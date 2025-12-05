import React, { useState } from "react";

export default function AddTask({ addTask }) {
  const [desc, setDesc] = useState("");
  const [state, setState] = useState("Scheduled");

  const submit = () => {
    if (!desc.trim()) return;
    addTask({ description: desc.trim(), state });
    setDesc("");
    setState("Scheduled");
    // optional: scroll new task into view
    setTimeout(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }), 100);
  };

  return (
    <section className="card add-task-row">
      <input
        className="task-input"
        placeholder="New task description..."
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
      />
      <select className="task-input small" value={state} onChange={(e) => setState(e.target.value)}>
        <option value="Scheduled">Scheduled</option>
        <option value="Ongoing">Ongoing</option>
        <option value="Finished">Finished</option>
      </select>
      <div style={{ display: "flex", gap: 8 }}>
        <button className="btn btn-primary" onClick={submit}>
          Add Task
        </button>
      </div>
    </section>
  );
}
