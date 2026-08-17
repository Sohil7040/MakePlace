import { getGeminiAI, generateText } from './gemini-provider.js';
import { prisma } from '../prisma.js';

export async function processAndEmbedDocument(documentId: string, extractedText: string) {
  const doc = await prisma.document.findUnique({ where: { id: documentId } });
  if (!doc) throw new Error('Document not found');

  await prisma.document.update({
    where: { id: documentId },
    data: { status: 'processing' },
  });

  try {
    const text = extractedText.trim();
    const chunkSize = 500;
    const chunks: string[] = [];

    for (let i = 0; i < text.length; i += chunkSize) {
      chunks.push(text.slice(i, i + chunkSize));
    }

    if (chunks.length === 0) chunks.push(text || 'Empty document');

    const ai = process.env.GEMINI_API_KEY ? getGeminiAI() : null;

    for (let idx = 0; idx < chunks.length; idx++) {
      const chunkText = chunks[idx];
      let embeddingVector: number[] = Array(768).fill(0.01);

      if (ai) {
        try {
          const response = await ai.models.embedContent({
            model: 'text-embedding-004',
            contents: chunkText,
          });
          const values = (response as any)?.embedding?.values || (response as any)?.embeddings?.[0]?.values;
          if (values) {
            embeddingVector = values;
          }
        } catch (e) {
          console.warn('Gemini embedding call failed, fallback vector used:', e);
        }
      }

      await prisma.documentChunk.create({
        data: {
          documentId,
          projectId: doc.projectId,
          workspaceId: doc.workspaceId,
          content: chunkText,
          chunkIndex: idx,
          embedding: embeddingVector,
        },
      });
    }

    await prisma.document.update({
      where: { id: documentId },
      data: { status: 'embedded', chunkCount: chunks.length, extractedText },
    });

    return { success: true, chunkCount: chunks.length };
  } catch (err) {
    console.error('Document processing error:', err);
    await prisma.document.update({
      where: { id: documentId },
      data: { status: 'failed' },
    });
    throw err;
  }
}

export async function askProjectAssistant(params: {
  projectId: string;
  query: string;
  userMessage: string;
}): Promise<{ answer: string; sources: Array<{ docTitle: string; content: string }> }> {
  const chunks = await prisma.documentChunk.findMany({
    where: { projectId: params.projectId },
    include: { document: true },
    take: 5,
  });

  const project = await prisma.project.findUnique({
    where: { id: params.projectId },
    include: {
      blueprint: true,
      constitution: true,
      apiContracts: true,
      tasks: true,
      decisions: true,
    },
  });

  const contextText = `
PROJECT NAME: ${project?.name || 'Project'}
DESCRIPTION: ${project?.description || ''}

PROJECT BLUEPRINT:
${project?.blueprint ? JSON.stringify(project.blueprint.problemStatement) : 'Not approved yet'}

TECHNICAL CONSTITUTION:
${project?.constitution ? JSON.stringify(project.constitution.apiConventions) : 'Standard conventions'}

ACTIVE TASKS:
${project?.tasks ? project.tasks.slice(0, 5).map(t => `- [${t.status}] ${t.title}`).join('\n') : ''}

PROJECT DOCUMENTS CONTEXT:
${chunks.map(c => `Doc: "${c.document?.title}"\nSnippet: ${c.content}`).join('\n---\n')}
`;

  const prompt = `You are ALIGN — the AI Technical Lead and Assistant for project "${project?.name}".
Answer the developer's question accurately based ONLY on the project context provided below.

USER QUESTION: ${params.userMessage}

PROJECT CONTEXT:
${contextText}

Provide a helpful, crisp markdown response for the team.`;

  const answer = await generateText(prompt);

  const sources = chunks.map(c => ({
    docTitle: c.document?.title || 'Project Document',
    content: c.content,
  }));

  return { answer, sources };
}
