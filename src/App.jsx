import React, { useEffect, useRef, useState } from "react";
import TaskList from "./TaskList";
import AddTask from "./AddTask";
import "./index.css";

/**
 * App:
 * - search + state filter
 * - pagination
 * - checkbox selection tracked via useRef
 * - select all / deselect / select page
 * - bulk delete + bulk change state
 */

export default function App() {
  const [tasks, setTasks] = useState([
    { id: 1, description: "Do The Homework", state: "Scheduled" },
    { id: 2, description: "Work out", state: "Ongoing" },
    { id: 3, description: "Read 10 pages", state: "Finished" },
  ]);

  const [nextId, setNextId] = useState(4);

  // Filters
  const [searchText, setSearchText] = useState("");
  const [stateFilter, setStateFilter] = useState("All");

  // Pagination
  const PAGE_SIZE = 5;
  const [page, setPage] = useState(1);

  // checkbox refs: map of id -> DOM input element
  const checkboxRefs = useRef({}); // { [id]: HTMLInputElement | null }
  const selectAllRef = useRef(null);

  // small state to force re-render when selection count changes
  const [selectedCount, setSelectedCount] = useState(0);

  // --- Task operations ---
  const addTask = (task) => {
    setTasks((prev) => [...prev, { ...task, id: nextId }]);
    setNextId((p) => p + 1);
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    // cleanup ref if present
    if (checkboxRefs.current[id]) {
      delete checkboxRefs.current[id];
    }
    // refresh selected count
    setTimeout(updateSelectedCount, 0);
  };

  const modifyDescription = (id) => (description) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, description } : t)));
  };

  const modifyState = (id) => (state) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, state } : t)));
  };

  // --- Filtering & pagination ---
  const filtered = tasks.filter((task) => {
    const matchesText = task.description.toLowerCase().includes(searchText.toLowerCase());
    const matchesState = stateFilter === "All" || task.state === stateFilter;
    return matchesText && matchesState;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  // ensure page stays valid when filters change
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [filtered.length, totalPages, page]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // --- Selection helpers using checkboxRefs ---
  const updateSelectedCount = () => {
    const ids = Object.keys(checkboxRefs.current).filter((k) => {
      const ref = checkboxRefs.current[k];
      return ref && ref.checked;
    });
    setSelectedCount(ids.length);
    // update selectAll checkbox (if all visible on page are selected)
    const allOnPageSelected =
      paginated.length > 0 &&
      paginated.every((t) => checkboxRefs.current[t.id] && checkboxRefs.current[t.id].checked);
    if (selectAllRef.current) selectAllRef.current.checked = allOnPageSelected;
  };

  // called by TaskItem when its checkbox changes
  const onItemCheckboxChange = () => {
    updateSelectedCount();
  };

  // Select all checkboxes on the *current page*
  const selectAllOnPage = () => {
    paginated.forEach((t) => {
      const ref = checkboxRefs.current[t.id];
      if (ref) ref.checked = true;
    });
    updateSelectedCount();
    if (selectAllRef.current) selectAllRef.current.checked = true;
  };

  const deselectAll = () => {
    Object.values(checkboxRefs.current).forEach((ref) => {
      if (ref) ref.checked = false;
    });
    updateSelectedCount();
    if (selectAllRef.current) selectAllRef.current.checked = false;
  };

  // toggle select all based on top checkbox
  const onSelectAllToggle = (checked) => {
    paginated.forEach((t) => {
      const ref = checkboxRefs.current[t.id];
      if (ref) ref.checked = checked;
    });
    updateSelectedCount();
  };

  const getSelectedIds = () =>
    Object.entries(checkboxRefs.current)
      .filter(([, ref]) => ref && ref.checked)
      .map(([id]) => Number(id));

  const deleteSelected = () => {
    const ids = new Set(getSelectedIds());
    if (ids.size === 0) return;
    setTasks((prev) => prev.filter((t) => !ids.has(t.id)));
    // cleanup refs
    ids.forEach((id) => delete checkboxRefs.current[id]);
    updateSelectedCount();
  };

  const changeStateSelected = (newState) => {
    const ids = new Set(getSelectedIds());
    if (ids.size === 0) return;
    setTasks((prev) => prev.map((t) => (ids.has(t.id) ? { ...t, state: newState } : t)));
    updateSelectedCount();
  };

  // When tasks change (add/delete), ensure refs only contain existing ids
  useEffect(() => {
    const validIds = new Set(tasks.map((t) => t.id));
    Object.keys(checkboxRefs.current).forEach((k) => {
      if (!validIds.has(Number(k))) delete checkboxRefs.current[k];
    });
    updateSelectedCount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks.length]);

  // render
  return (
    <>
      <nav className="top-nav">
        <div className="nav-left">
          <div className="nav-logo-icon">✓</div>
          <div className="nav-title">TaskPulse</div>
        </div>

        <div className="nav-actions">
          <button
            className="btn btn-ghost"
            onClick={() => {
              setSearchText("");
              setStateFilter("All");
              setPage(1);
            }}
          >
            Reset filters
          </button>
          <button className="btn btn-ghost" onClick={() => deselectAll()}>
            Deselect
          </button>
        </div>
      </nav>

      <main className="main-wrap">
        <div className="container">
          <h1 className="headline">Task Manager</h1>

          {/* Filters */}
          <section className="card toolbar">
            <div className="toolbar-row">
              <div className="toolbar-left">
                <input
                  className="task-input"
                  placeholder="Search tasks..."
                  value={searchText}
                  onChange={(e) => {
                    setSearchText(e.target.value);
                    setPage(1);
                  }}
                />
                <select
                  className="task-input"
                  value={stateFilter}
                  onChange={(e) => {
                    setStateFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="All">All</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Ongoing">Ongoing</option>
                  <option value="Finished">Finished</option>
                </select>
              </div>

              <div className="toolbar-right">
                <label className="select-all">
                  <input
                    ref={selectAllRef}
                    type="checkbox"
                    onChange={(e) => onSelectAllToggle(e.target.checked)}
                  />
                  <span>Select page</span>
                </label>

                <button className="btn btn-ghost" onClick={selectAllOnPage}>
                  Select visible
                </button>
                <button className="btn btn-danger" onClick={deleteSelected}>
                  Delete selected
                </button>

                <select
                  className="task-input small"
                  onChange={(e) => {
                    if (e.target.value) {
                      changeStateSelected(e.target.value);
                      e.target.value = "";
                    }
                  }}
                  defaultValue=""
                >
                  <option value="">Change state...</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Ongoing">Ongoing</option>
                  <option value="Finished">Finished</option>
                </select>

                <div className="selected-count">Selected: {selectedCount}</div>
              </div>
            </div>
          </section>

          {/* Task list */}
          <section className="task-list-section">
            <TaskList
              tasks={paginated}
              deleteTask={deleteTask}
              modifyDescription={modifyDescription}
              modifyState={modifyState}
              checkboxRefs={checkboxRefs}
              onItemCheckboxChange={onItemCheckboxChange}
            />
          </section>

          {/* Pagination */}
          <section className="pagination-row">
            <button className="btn btn-ghost" disabled={page === 1} onClick={() => setPage(1)}>
              « First
            </button>
            <button className="btn btn-ghost" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              ‹ Prev
            </button>

            <div className="page-pill">
              Page {page} / {totalPages} ({filtered.length} items)
            </div>

            <button className="btn btn-ghost" disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))}>
              Next ›
            </button>
            <button className="btn btn-ghost" disabled={page === totalPages} onClick={() => setPage(totalPages)}>
              Last »
            </button>
          </section>

          {/* Add task */}
          <AddTask addTask={addTask} />
        </div>
      </main>
    </>
  );
}
