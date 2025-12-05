import React, { useEffect, useState } from "react";

/**
 * Props:
 * - task
 * - deleteTask(id)
 * - modifyDescription(id)(newDesc)
 * - modifyState(id)(newState)
 * - checkboxRefs (useRef passed down)
 * - onItemCheckboxChange() -> called to update selected count
 */

export default function TaskItem({
  task,
  deleteTask,
  modifyDescription,
  modifyState,
  checkboxRefs,
  onItemCheckboxChange,
}) {
  const [editing, setEditing] = useState(false);
  const [localDesc, setLocalDesc] = useState(task.description);
  const [localState, setLocalState] = useState(task.state);

  // sync when task props change (e.g., bulk state change)
  useEffect(() => {
    setLocalDesc(task.description);
    setLocalState(task.state);
  }, [task.description, task.state]);

  const handleCheckboxRef = (el) => {
    if (el) checkboxRefs.current[task.id] = el;
    else delete checkboxRefs.current[task.id];
  };

  const save = () => {
    if (localDesc.trim()) modifyDescription(task.id)(localDesc.trim());
    modifyState(task.id)(localState);
    setEditing(false);
  };

  return (
    <div className="task-item card">
      <div className="task-left">
        <input
          type="checkbox"
          className="task-checkbox"
          ref={handleCheckboxRef}
          onChange={() => onItemCheckboxChange()}
          aria-label={`Select task ${task.id}`}
        />
      </div>

      <div className="task-main">
        <div className="task-top">
          {editing ? (
            <input
              className="task-input"
              value={localDesc}
              onChange={(e) => setLocalDesc(e.target.value)}
            />
          ) : (
            <div className="task-title">{task.description}</div>
          )}

          <div className={`task-state pill ${"task-" + task.state.toLowerCase()}`}>{task.state}</div>
        </div>

        <div className="task-actions">
          <select
            className="task-input small"
            value={localState}
            onChange={(e) => {
              setLocalState(e.target.value);
              // also update immediately for convenience
              modifyState(task.id)(e.target.value);
            }}
          >
            <option value="Scheduled">Scheduled</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Finished">Finished</option>
          </select>

          <div className="action-buttons">
            {editing ? (
              <>
                <button className="btn btn-primary" onClick={save}>
                  Save
                </button>
                <button className="btn btn-ghost" onClick={() => { setEditing(false); setLocalDesc(task.description); }}>
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button className="btn btn-ghost" onClick={() => setEditing(true)}>
                  Modify
                </button>
                <button className="btn btn-danger" onClick={() => deleteTask(task.id)}>
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
