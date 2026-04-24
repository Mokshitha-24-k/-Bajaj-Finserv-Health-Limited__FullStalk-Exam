const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const student = {
  fullName: "Kamatham Naga Sai Mokshitha ",
  dob: "24-03-2005",
  email: "mokshitha_kamatham@srmap.edu.in",
  roll: "AP23110011090"
};

function isValidEdge(str) {
  str = str.trim();

  if (!str) return false;
  if (!/^[A-Z]->[A-Z]$/.test(str)) return false;

  const [parent, child] = str.split("->");

  if (parent === child) return false;

  return true;
}

function detectCycle(root, graph, visited, stack) {
  visited.add(root);
  stack.add(root);

  const children = graph[root] || [];

  for (let child of children) {
    if (!visited.has(child)) {
      if (detectCycle(child, graph, visited, stack)) return true;
    } else if (stack.has(child)) {
      return true;
    }
  }

  stack.delete(root);
  return false;
}

function buildTree(node, graph) {
  let obj = {};

  const children = graph[node] || [];

  for (let child of children) {
    obj[child] = buildTree(child, graph);
  }

  return obj;
}

function getDepth(node, graph) {
  const children = graph[node] || [];

  if (children.length === 0) return 1;

  let maxDepth = 0;

  for (let child of children) {
    maxDepth = Math.max(maxDepth, getDepth(child, graph));
  }

  return maxDepth + 1;
}

app.post("/bfhl", (req, res) => {
  try {
    const data = req.body.data || [];

    const invalid_entries = [];
    const duplicate_edges = [];

    const graph = {};
    const childParent = {};
    const allNodes = new Set();
    const seen = new Set();

    for (let raw of data) {
      if (typeof raw === 'string') {
        raw = raw.replace(/"/g, '').replace(/'/g, '').trim();
      }

      if (!raw) continue;

      if (!isValidEdge(raw)) {
        invalid_entries.push(raw);
        continue;
      }

      if (seen.has(raw)) {
        duplicate_edges.push(raw);
        continue;
      }

      seen.add(raw);

      const [parent, child] = raw.split("->");

      if (childParent[child]) continue;

      childParent[child] = parent;

      if (!graph[parent]) graph[parent] = [];
      graph[parent].push(child);

      allNodes.add(parent);
      allNodes.add(child);
    }

    let roots = [...allNodes].filter(n => !childParent[n]).sort();

    const visitedGlobal = new Set();
    const hierarchies = [];

    let totalTrees = 0;
    let totalCycles = 0;

    let largestDepth = 0;
    let largestRoot = "";

    for (let root of roots) {
      if (visitedGlobal.has(root)) continue;

      const visited = new Set();
      const stack = new Set();

      const hasCycle = detectCycle(root, graph, visited, stack);

      visited.forEach(v => visitedGlobal.add(v));

      if (hasCycle) {
        totalCycles++;

        hierarchies.push({
          root,
          tree: {},
          has_cycle: true
        });
      } else {
        const tree = {};
        tree[root] = buildTree(root, graph);

        const depth = getDepth(root, graph);

        hierarchies.push({
          root,
          tree,
          depth
        });

        totalTrees++;

        if (
          depth > largestDepth ||
          (depth === largestDepth && root < largestRoot)
        ) {
          largestDepth = depth;
          largestRoot = root;
        }
      }
    }

    res.json({
      user_id: `${student.fullName.toLowerCase()}_${student.dob}`,
      email_id: student.email,
      college_roll_number: student.roll,
      hierarchies,
      invalid_entries,
      duplicate_edges,
      summary: {
        total_trees: totalTrees,
        total_cycles: totalCycles,
        largest_tree_root: largestRoot
      }
    });
  } catch (error) {
    res.status(500).json({
      error: "Internal Server Error"
    });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public/index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});