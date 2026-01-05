let array = [];
let highlightIndices = { active: [], compare: [] };
const complexities = {
    bubble: { name: "Bubble Sort", worst: "O(n²)", avg: "O(n²)", best: "O(n)" },
    insertion: { name: "Insertion Sort", worst: "O(n²)", avg: "O(n²)", best: "O(n)" },
    selection: { name: "Selection Sort", worst: "O(n²)", avg: "O(n²)", best: "O(n²)" },
    heap: { name: "Heap Sort", worst: "O(n log n)", avg: "O(n log n)", best: "O(n log n)" }
};

function setRot(m) { document.getElementById('status-text').innerText = m; }

function setCustomArray() {
    const input = document.getElementById('user-input').value;
    if (!input) return;
    array = input.split(',').map(num => parseInt(num.trim())).filter(num => !isNaN(num));
    resetView();
    renderArray();
}

function resetArray() {
    array = Array.from({length: 8}, () => Math.floor(Math.random() * 90) + 10);
    resetView();
    renderArray();
}

function resetView() {
    document.getElementById('tree-canvas').style.display = 'none';
    document.getElementById('array-container').style.display = 'flex';
    document.getElementById('complexity-info').style.display = 'none';
    highlightIndices = { active: [], compare: [] };
    setRot("Ready");
}

function renderArray() {
    const container = document.getElementById('array-container');
    container.innerHTML = '';
    array.forEach((val, i) => {
        const div = document.createElement('div');
        div.className = 'sort-node';
        
        if (highlightIndices.active.includes(i)) {
            div.classList.add('node-active');
        } else if (highlightIndices.compare.includes(i)) {
            div.classList.add('node-comparing');
        }
        
        div.innerText = val;
        container.appendChild(div);
    });
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function bubbleSort() {
    showComplexity('bubble');
    for (let i = 0; i < array.length; i++) {
        for (let j = 0; j < array.length - i - 1; j++) {
            highlightIndices.compare = [j, j + 1];
            renderArray();
            await sleep(500);
            
            if (array[j] > array[j + 1]) {
                highlightIndices.compare = [];
                highlightIndices.active = [j, j + 1];
                setRot(`Swapping ${array[j]} and ${array[j+1]}`);
                [array[j], array[j + 1]] = [array[j + 1], array[j]];
                renderArray();
                await sleep(600);
            }
            highlightIndices.active = [];
            highlightIndices.compare = [];
        }
    }
    renderArray();
    setRot("Sorted Successfully!");
}

async function selectionSort() {
    showComplexity('selection');
    for (let i = 0; i < array.length; i++) {
        let min = i;
        for (let j = i + 1; j < array.length; j++) {
            highlightIndices.compare = [i, j];
            renderArray();
            await sleep(400);
            if (array[j] < array[min]) min = j;
        }
        highlightIndices.active = [i, min];
        setRot(`Found minimum: ${array[min]}`);
        [array[i], array[min]] = [array[min], array[i]];
        renderArray();
        await sleep(700);
        highlightIndices.active = [];
    }
    renderArray();
    setRot("Sorted Successfully!");
}

async function insertionSort() {
    showComplexity('insertion');
    for (let i = 1; i < array.length; i++) {
        let key = array[i];
        let j = i - 1;
        highlightIndices.active = [i];
        renderArray();
        await sleep(500);

        while (j >= 0 && array[j] > key) {
            highlightIndices.compare = [j];
            setRot(`Moving ${array[j]} to the right`);
            array[j + 1] = array[j];
            j--;
            renderArray();
            await sleep(500);
        }
        array[j + 1] = key;
        highlightIndices.active = [];
        highlightIndices.compare = [];
        renderArray();
        await sleep(400);
    }
    setRot("Sorted Successfully!");
}

async function startHeapSort() {
    showComplexity('heap');
    document.getElementById('array-container').style.display = 'none';
    document.getElementById('tree-canvas').style.display = 'block';
    let n = array.length;
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) await treeHeapify(n, i);
    for (let i = n - 1; i > 0; i--) {
        highlightIndices.active = [0, i];
        renderTree(); await sleep(700);
        [array[0], array[i]] = [array[i], array[0]];
        renderTree(); await sleep(700);
        await treeHeapify(i, 0);
    }
    highlightIndices.active = [];
    renderTree();
    setRot("Heap Sort Complete!");
}

async function treeHeapify(n, i) {
    let largest = i;
    let l = 2 * i + 1, r = 2 * i + 2;
    highlightIndices.compare = [i, l, r].filter(idx => idx < n);
    renderTree(); await sleep(500);
    if (l < n && array[l] > array[largest]) largest = l;
    if (r < n && array[r] > array[largest]) largest = r;
    if (largest !== i) {
        highlightIndices.active = [i, largest];
        [array[i], array[largest]] = [array[largest], array[i]];
        renderTree(); await sleep(600);
        await treeHeapify(n, largest);
    }
}

function renderTree() {
    const w = 800, h = 400;
    d3.select("#tree-canvas").selectAll("*").remove();
    const svg = d3.select("#tree-canvas").append("svg").attr("width", w).attr("height", h)
                  .append("g").attr("transform", "translate(0,40)");
    function getStructure(idx) {
        if (idx >= array.length) return null;
        return { name: array[idx], index: idx, children: [getStructure(2 * idx + 1), getStructure(2 * idx + 2)].filter(d => d) };
    }
    const root = d3.hierarchy(getStructure(0));
    d3.tree().size([w, 280])(root);
    svg.selectAll(".link").data(root.links()).enter().append("line").attr("class", "link")
       .attr("x1", d => d.source.x).attr("y1", d => d.source.y).attr("x2", d => d.target.x).attr("y2", d => d.target.y);
    const nodes = svg.selectAll(".node").data(root.descendants()).enter().append("g")
       .attr("class", d => highlightIndices.active.includes(d.data.index) ? "node active" : (highlightIndices.compare.includes(d.data.index) ? "node comparing" : "node"))
       .attr("transform", d => `translate(${d.x},${d.y})`);
    nodes.append("circle").attr("r", 20);
    nodes.append("text").attr("dy", 5).attr("text-anchor", "middle").style("font-weight","bold").text(d => d.data.name);
}

function showComplexity(type) {
    const info = complexities[type];
    document.getElementById('complexity-info').style.display = 'inline-block';
    document.getElementById('algo-name').innerText = info.name;
    document.getElementById('worst-case').innerText = info.worst;
    document.getElementById('avg-case').innerText = info.avg;
    document.getElementById('best-case').innerText = info.best;
}

resetArray();