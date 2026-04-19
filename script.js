let array = [];
let steps = [];
let currentStep = 0;
let isPlaying = false;

// Generate array
function generateArray() {
    const barsContainer = document.getElementById("bars");
    const indexContainer = document.getElementById("indices");

    barsContainer.innerHTML = "";
    indexContainer.innerHTML = "";

    array = [];

    for (let i = 0; i < 8; i++) {
        let val = Math.floor(Math.random() * 90) + 10;
        array.push(val);

        let bar = document.createElement("div");
        bar.className = "bar";
        bar.innerText = val;
        barsContainer.appendChild(bar);

        let idx = document.createElement("div");
        idx.className = "index";
        idx.innerText = i;
        indexContainer.appendChild(idx);
    }

    steps = [];
    currentStep = 0;
}

// Helpers
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function getSpeed() {
    return parseInt(document.getElementById("speed").value);
}

// Complexity
function updateComplexity() {
    let algo = document.getElementById("algo").value;

    let timeMap = {
        bubble: "O(n²)",
        selection: "O(n²)",
        insertion: "O(n²)"
    };

    let spaceMap = {
        bubble: "O(1)",
        selection: "O(1)",
        insertion: "O(1)"
    };

    document.getElementById("complexity").innerText = timeMap[algo];
    document.getElementById("spaceComplexity").innerText = spaceMap[algo];
}

// Highlight indices
function highlightIndices(i, j) {
    let bars = document.querySelectorAll(".bar");

    bars.forEach(b => b.classList.remove("active"));

    if (bars[i]) bars[i].classList.add("active");
    if (bars[j]) bars[j].classList.add("active");
}

// Reset colors
function resetColors() {
    document.querySelectorAll(".bar").forEach(bar => {
        bar.classList.remove("compare", "swap", "active");
    });
}

// Swap bars (REAL movement)
async function swapBars(i, j) {
    let bars = document.querySelectorAll(".bar");
    let container = document.getElementById("bars");

    let bar1 = bars[i];
    let bar2 = bars[j];

    resetColors();
    highlightIndices(i, j);

    bar1.classList.add("compare");
    bar2.classList.add("compare");
    await sleep(getSpeed() / 2);

    bar1.classList.remove("compare");
    bar2.classList.remove("compare");

    bar1.classList.add("swap");
    bar2.classList.add("swap");

    let rect1 = bar1.getBoundingClientRect();
    let rect2 = bar2.getBoundingClientRect();
    let dx = rect2.left - rect1.left;

    bar1.style.transform = `translateX(${dx}px) translateY(-30px)`;
    bar2.style.transform = `translateX(${-dx}px) translateY(30px)`;

    await sleep(getSpeed());

    bar1.style.transform = "";
    bar2.style.transform = "";

    // Swap DOM elements (bars only)
    if (i < j) {
        container.insertBefore(bar2, bar1);
    } else {
        container.insertBefore(bar1, bar2);
    }
}

// Play / Pause
async function togglePlay() {
    const btn = document.getElementById("playBtn");

    if (!isPlaying) {
        isPlaying = true;
        btn.innerText = "⏸ Pause";

        while (isPlaying && currentStep < steps.length) {
            await nextStep();
        }

        isPlaying = false;
        btn.innerText = "▶ Play";
        resetColors();
    } else {
        isPlaying = false;
        btn.innerText = "▶ Play";
    }
}

// Generate steps
function generateSteps() {
    steps = [];
    currentStep = 0;

    let arr = [...array];
    let algo = document.getElementById("algo").value;

    updateComplexity();

    if (algo === "bubble") bubbleSteps(arr);
    else if (algo === "selection") selectionSteps(arr);
    else if (algo === "insertion") insertionSteps(arr);
}

// Algorithms
function bubbleSteps(arr) {
    for (let i = 0; i < arr.length; i++) {
        for (let j = 0; j < arr.length - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                steps.push({ i: j, j: j + 1 });
                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
            }
        }
    }
}

function selectionSteps(arr) {
    for (let i = 0; i < arr.length; i++) {
        let min = i;
        for (let j = i + 1; j < arr.length; j++) {
            if (arr[j] < arr[min]) min = j;
        }
        if (min !== i) {
            steps.push({ i: i, j: min });
            [arr[i], arr[min]] = [arr[min], arr[i]];
        }
    }
}

function insertionSteps(arr) {
    for (let i = 1; i < arr.length; i++) {
        let j = i;
        while (j > 0 && arr[j] < arr[j - 1]) {
            steps.push({ i: j, j: j - 1 });
            [arr[j], arr[j - 1]] = [arr[j - 1], arr[j]];
            j--;
        }
    }
}

// Controls
async function nextStep() {
    if (currentStep >= steps.length) {
        resetColors();
        return;
    }

    let { i, j } = steps[currentStep];
    await swapBars(i, j);
    currentStep++;
}

async function prevStep() {
    if (currentStep <= 0) return;

    currentStep--;
    generateArray();

    let temp = steps.slice(0, currentStep);

    for (let s of temp) {
        await swapBars(s.i, s.j);
    }
}

// Init
generateArray();
updateComplexity();