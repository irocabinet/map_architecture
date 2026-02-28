import React, { useEffect, useState, useCallback } from "react";
import ReactFlow, {
  addEdge,
  Controls,
  Background,
  Position
} from "reactflow";
import "reactflow/dist/style.css";

function Flow() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [flowId, setFlowId] = useState("root");
  const [history, setHistory] = useState([]);

  // -------------------------
  // LOAD FLOW
  // -------------------------
  useEffect(() => {
    fetch(`http://localhost:5000/flow/${flowId}`)
      .then(res => res.json())
      .then(data => {

        const n = (data.nodes || []).map((node, i) => ({
          id: node.id,
          data: {
            label: node.label || "Unnamed",
            child: node.child
          },
          position: node.position || { x: i * 200, y: 100 },
          sourcePosition: Position.Right,
          targetPosition: Position.Left
        }));

        const e = (data.edges || []).map((edge, i) => ({
          id: edge.id || "e" + i,
          source: edge.source,
          target: edge.target,
          type: "smoothstep"
        }));

        setNodes(n);
        setEdges(e);
      });
  }, [flowId]);

  // -------------------------
  // DRILL DOWN
  // -------------------------
  const onNodeClick = (event, node) => {
    if (node.data.child) {
      setHistory(prev => [...prev, flowId]);
      setFlowId(node.data.child);
    }
  };

  // -------------------------
  // RENAME NODE
  // -------------------------
  const onNodeDoubleClick = (event, node) => {
    const newLabel = prompt("New name:", node.data.label);
    if (!newLabel || newLabel.trim() === "") return;

    setNodes((nds) =>
      nds.map((n) =>
        n.id === node.id
          ? { ...n, data: { ...n.data, label: newLabel } }
          : n
      )
    );
  };

  // -------------------------
  // DELETE SELECTED
  // -------------------------
  const deleteSelected = () => {
    setNodes((nds) => {
      const selectedIds = nds.filter(n => n.selected).map(n => n.id);

      setEdges((eds) =>
        eds.filter(e =>
          !selectedIds.includes(e.source) &&
          !selectedIds.includes(e.target)
        )
      );

      return nds.filter(n => !selectedIds.includes(n.id));
    });
  };

  // -------------------------
  // BACK
  // -------------------------
  const goBack = () => {
    setHistory(prev => {
      if (prev.length === 0) return prev;
      const newHistory = [...prev];
      const previousFlow = newHistory.pop();
      setFlowId(previousFlow);
      return newHistory;
    });
  };

  // -------------------------
  // CONNECT NODES
  // -------------------------
  const onConnect = useCallback(
    (params) =>
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            type: "smoothstep"
          },
          eds
        )
      ),
    []
  );

  // -------------------------
  // ADD NODE
  // -------------------------
  const addNode = () => {
    const id = Date.now().toString();

    setNodes((nds) => [
      ...nds,
      {
        id,
        data: { label: "New Node" },
        position: {
          x: Math.random() * 600,
          y: Math.random() * 400
        },
        sourcePosition: Position.Right,
        targetPosition: Position.Left
      }
    ]);
  };

  // -------------------------
  // SAVE FLOW
  // -------------------------
  const saveFlow = () => {
    fetch(`http://localhost:5000/save/${flowId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ nodes, edges })
    });
  };

  return (
    <div style={{ height: "650px" }}>
      <div style={{ marginBottom: "10px" }}>
        <button onClick={goBack}>⬅ Back</button>
        <button onClick={addNode}>➕ Add Node</button>
        <button onClick={deleteSelected}>🗑 Delete</button>
        <button onClick={saveFlow}>💾 Save</button>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onNodeDoubleClick={onNodeDoubleClick}
        fitView
      >
        <Controls />
        <Background />
      </ReactFlow>
    </div>
  );
}

export default Flow;