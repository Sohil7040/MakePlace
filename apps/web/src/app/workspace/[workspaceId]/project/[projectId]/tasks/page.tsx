'use client';

import React, { useEffect, useState } from 'react';
import { ProjectLayout } from '@/components/layout/project-layout';
import { tasksApi, Task } from '@/lib/api';
import { X } from 'lucide-react';

export default function TasksPage({
  params,
}: {
  params: { workspaceId: string; projectId: string };
}) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [filter, setFilter] = useState<'all' | 'my' | 'blocked' | 'done'>('all');

  useEffect(() => {
    fetchTasks();
  }, [params.projectId]);

  const fetchTasks = () => {
    setLoading(true);
    tasksApi
      .listByProject(params.projectId)
      .then((res) => setTasks(res.tasks))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  const updateStatus = async (taskId: string, newStatus: any) => {
    try {
      await tasksApi.update(taskId, { status: newStatus });
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
      );
      if (selectedTask?.id === taskId) {
        setSelectedTask((prev) => (prev ? { ...prev, status: newStatus } : null));
      }
    } catch (err) {
      console.error('Update status error:', err);
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'blocked') return t.status === 'blocked';
    if (filter === 'done') return t.status === 'done';
    if (filter === 'my') return t.owner?.name?.includes('Alex') || t.owner?.name?.includes('Lead');
    return true;
  });

  return (
    <ProjectLayout
      title="Work Items"
      subtitle="Tasks, Dependencies, and Interfaces"
    >
      <div className="space-y-6 max-w-4xl font-sans">
        <div className="flex items-center justify-between border-b border-[#E1E8ED] pb-4">
          <div>
            <h2 className="text-lg font-semibold text-[#2C3E50]">Work Workspace</h2>
            <p className="text-[13px] text-[#94A3B8]">
              {tasks.length} total work items defined in project context
            </p>
          </div>

          <div className="flex items-center gap-2 text-[13px]">
            {(['all', 'my', 'blocked', 'done'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-[13px] capitalize transition-all ${
                  filter === f
                    ? 'bg-[#EBF2FC] text-[#4A90E2] font-semibold border border-[#4A90E2]/30'
                    : 'bg-white text-[#6B7C93] hover:text-[#2C3E50] border border-[#E1E8ED]'
                }`}
              >
                {f === 'all' ? 'All Tasks' : f === 'my' ? 'My Tasks' : f === 'blocked' ? 'Blocked' : 'Completed'}
              </button>
            ))}
          </div>
        </div>

        {/* Task List */}
        {loading ? (
          <div className="py-20 text-center text-[14px] text-[#94A3B8]">Loading work items...</div>
        ) : filteredTasks.length === 0 ? (
          <div className="p-8 bg-white border border-[#E1E8ED] rounded-xl shadow-card text-center space-y-3">
            <p className="text-[14px] text-[#94A3B8]">No tasks match the selected filter.</p>
            <button
              onClick={() => setFilter('all')}
              className="text-[#4A90E2] hover:underline text-[14px] font-medium"
            >
              Clear filter
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredTasks.map((task) => {
              const isBlocked = task.status === 'blocked';
              const isDone = task.status === 'done';

              return (
                <div
                  key={task.id}
                  onClick={() => setSelectedTask(task)}
                  className={`p-4 bg-white hover:bg-[#F8F9FA] border border-[#E1E8ED] rounded-xl cursor-pointer transition-all shadow-subtle space-y-2 ${
                    selectedTask?.id === task.id ? 'ring-2 ring-[#4A90E2] border-[#4A90E2]' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-[14px] font-medium text-[#2C3E50] flex items-center gap-2">
                        <span>{task.title}</span>
                      </div>
                      <div className="text-[13px] text-[#94A3B8] flex items-center gap-2">
                        <span className="text-[#2C3E50] font-medium">{task.owner?.name || 'Unassigned'}</span>
                        <span>·</span>
                        <span className="capitalize">{task.owner?.experience || 'Developer'}</span>
                        {task.estimate && (
                          <>
                            <span>·</span>
                            <span>{task.estimate}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={task.status}
                        onChange={(e) => updateStatus(task.id, e.target.value)}
                        className={`text-[12px] font-mono rounded-lg px-2.5 py-1.5 bg-[#F8F9FA] border focus:outline-none focus:ring-2 focus:ring-[#4A90E2]/20 ${
                          isDone
                            ? 'text-[#059669] border-[#059669]/30'
                            : isBlocked
                            ? 'text-[#E74C3C] border-[#E74C3C]/30'
                            : 'text-[#6B7C93] border-[#E1E8ED]'
                        }`}
                      >
                        <option value="todo">todo</option>
                        <option value="in_progress">in_progress</option>
                        <option value="blocked">blocked</option>
                        <option value="done">done</option>
                      </select>
                    </div>
                  </div>

                  {/* Context snippet */}
                  {task.relatedApi && (
                    <div className="font-mono text-[12px] text-[#4A90E2] bg-[#EBF2FC] px-2.5 py-1 rounded-md inline-block border border-[#4A90E2]/20">
                      {task.relatedApi.method} {task.relatedApi.path}
                    </div>
                  )}

                  {isBlocked && (
                    <div className="text-[13px] text-[#E74C3C] pt-1">
                      Blocked by:{' '}
                      {task.dependencies?.[0]?.dependsOnTask?.title || 'Upstream database dependency'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Task Detail Slide-over Panel */}
        {selectedTask && (
          <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white border-l border-[#E1E8ED] p-6 shadow-card-lg z-40 overflow-y-auto space-y-6">
            <div className="flex items-center justify-between border-b border-[#E1E8ED] pb-4">
              <span className="text-[12px] text-[#94A3B8] uppercase font-mono tracking-wider">
                Task Detail
              </span>
              <button
                onClick={() => setSelectedTask(null)}
                className="text-[#94A3B8] hover:text-[#2C3E50] p-1 rounded-lg hover:bg-[#F0F4F8] transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="text-[16px] font-semibold text-[#2C3E50]">
                {selectedTask.title}
              </h3>
              <div className="text-[13px] text-[#6B7C93]">
                Owner: {selectedTask.owner?.name || 'Unassigned'}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                Description
              </div>
              <p className="text-[14px] text-[#6B7C93] leading-relaxed">
                {selectedTask.description || 'No description provided.'}
              </p>
            </div>

            {selectedTask.acceptanceCriteria?.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                  Acceptance Criteria
                </div>
                <ul className="list-disc list-inside space-y-1 text-[14px] text-[#6B7C93]">
                  {selectedTask.acceptanceCriteria.map((criterion, i) => (
                    <li key={i}>{criterion}</li>
                  ))}
                </ul>
              </div>
            )}

            {selectedTask.relatedApi && (
              <div className="space-y-1.5 pt-2 border-t border-[#E1E8ED]">
                <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider">
                  Related API Contract
                </div>
                <div className="font-mono text-[13px] text-[#4A90E2] bg-[#EBF2FC] p-3 rounded-lg border border-[#4A90E2]/20">
                  {selectedTask.relatedApi.method} {selectedTask.relatedApi.path}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#E1E8ED]">
              <div className="text-[11px] font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">
                Status
              </div>
              <div className="flex gap-2">
                {['todo', 'in_progress', 'blocked', 'done'].map((st) => (
                  <button
                    key={st}
                    onClick={() => updateStatus(selectedTask.id, st)}
                    className={`px-3 py-1.5 rounded-lg text-[13px] capitalize ${
                      selectedTask.status === st
                        ? 'bg-[#4A90E2] text-white font-medium shadow-card'
                        : 'bg-[#F8F9FA] text-[#6B7C93] border border-[#E1E8ED] hover:border-[#4A90E2]'
                    }`}
                  >
                    {st.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </ProjectLayout>
  );
}
