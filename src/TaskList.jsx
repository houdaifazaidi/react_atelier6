import React from "react";
import TaskItem from "./TaskItem";

export default function TaskList({
  tasks,
  deleteTask,
  modifyDescription,
  modifyState,
  checkboxRefs,
  onItemCheckboxChange,
}) {
  if (!tasks || tasks.length === 0) {
    return <div className="empty-state">No tasks to show.</div>;
  }

  return (
    <div className="task-list">
      {tasks.map((t) => (
        <TaskItem
          key={t.id}
          task={t}
          deleteTask={deleteTask}
          modifyDescription={modifyDescription}
          modifyState={modifyState}
          checkboxRefs={checkboxRefs}
          onItemCheckboxChange={onItemCheckboxChange}
        />
      ))}
    </div>
  );
}
