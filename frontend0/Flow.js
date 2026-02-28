import React, { useEffect, useState, useCallback } from "react";
import ReactFlow, {
  addEdge,
  Controls,
  Background
} from "reactflow";
import "reactflow/dist/style.css";

function Flow() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [flowId, setFlowId] = useState("root");
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetch(`http://localhost:5000/flow/${flowId}`)
      .then(res => res.json())
      .then(data => {
        const n = data.nodes.map((node, i) => ({
          id: node.id,
          data: { label: node.label, child: node.child },
          position: node.position || { x: i * 200, y: 100 }
        }));

        const e = data.edges.map((edge, i) => ({
          id: edge.id || "e" + i,
          source: edge.source,
          target: edge.target
        }));

        setNodes(n);
        setEdges(e);
      });
  }, [flowId]);

  // drill-down
  const onNodeClick = (event, node) => {
    if (node.data.child) {
      setHistory([...history, flowId]);
      setFlowId(node.data.child);
    }
  };

  // rename node (double click)
  const onNodeDoubleClick = (event, node) => {
    const newLabel = prompt("New name:", node.data.label);
    if (!newLabel) return;

    setNodes((nds) =>
      nds.map((n) =>
        n.id === node.id
          ? { ...n, data: { ...n.data, label: newLabel } }
          : n
      )
    );
  };

  // delete node
  const deleteSelected = () => {
    const selectedIds = nodes.filter(n => n.selected).map(n => n.id);

    setNodes(nodes.filter(n => !selectedIds.includes(n.id)));
    setEdges(edges.filter(e =>
      !selectedIds.includes(e.source) &&
      !selectedIds.includes(e.target)
    ));
  };

  // back
  const goBack = () => {
    const prev = history.pop();
    setHistory([...history]);
    setFlowId(prev || "root");
  };

  // connect
  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    []
  );

  // add node
  const addNode = () => {
    const id = Date.now().toString();
    setNodes([
      ...nodes,
      {
        id,
        data: { label: "New Node" },
        position: { x: Math.random() * 400, y: Math.random() * 400 }
      }
    ]);
  };

  // save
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
    <div style={{ height: "600px" }}>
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