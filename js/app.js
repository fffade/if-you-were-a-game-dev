
// TODO: Move configuration to separate file
const config = {
  initialLines: 100,
  linesGrowthByProject: 1.2,
  hydrationStatuses: {
    1.01: "Overhydrated",
    0.8: "Healthy",
    0.5: "Mildly Dehydrated",
    0.2: "Thirsty",
    0.01: "Severely Dehydrated",
    0: "Unconscious"
  }
};

const gameState =
{
  phase: 0,
  project: {
    index: -1,
    title: "",
    linesWritten: 0,
    linesNeeded: 0,
  },
  stats: {
    hydrationLevel: 0,
    hydrationStatus: "",
    codingEfficiency: 0.0
  }
};

/* Project name generator */
// TODO: Move to separate file
function generateProjectName()
{
  const prefixes = ["Gray", "The Last Of", "Dead by", "Mine", "Farming", "Trucker", "I Am", "Call of", "Doom", "Gooning", "The 27th"];
  const suffixes = ["Space", "Battalion", "Slice of Bread", "Craft", "Coconut Water", "Gooning", "Anime Girls", "TicToc", ""];
  const additions = [" 2025", " 2026", " Remake", " Remastered", ": An Indie Experience"];
  const additionChance = 0.1;

  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
  const containsAddition = Math.random() <= additionChance;
  const addition = containsAddition ? additions[Math.floor(Math.random() * additions.length)] : "";

  return prefix + " " + suffix + addition;
}

/* Terminal */
// TODO: Move to separate file
const maxTerminalEntries = 10;
const terminalEntries = [];
function addTerminalEntry(text) {
  terminalEntries.push(text);
  if(terminalEntries.length > maxTerminalEntries)
    terminalEntries.shift();
  updateTerminalUI();
}
function updateTerminalUI()
{
  const terminalElement = document.getElementById('terminal');
  terminalElement.innerHTML = '';

  for(let i = 0; i < terminalEntries.length; i++) {
    const entry = document.createElement('p');
    entry.textContent = "> " + terminalEntries[i];
    entry.className = 'terminal-entry';
    terminalElement.appendChild(entry);
  }
}

// Attaches a UI element (HTML) to the game stats
const updateUIFns = [];
function bindElement(elementId, getStat) {
  const el = document.getElementById(elementId);
  if (el) {
    updateUIFns.push(() => {
      const newVal = getStat();
      // Only update the DOM if the value actually changed (saves CPU)
      if (el.textContent !== newVal.toString()) {
        el.textContent = newVal;
      }
    });
  } else {
    console.warn(`Could not find element: ${elementId}`);
  }
}

// Binds an element to update the UI with a function
function bindElementToFn(elementId, fn) {
  updateUIFns.push(() => fn(document.getElementById(elementId)));
}

// Binds an action button to a function
function bindButton(elementId, fn) {
  document.getElementById(elementId).addEventListener('click', fn);
}

// Updates the entire UI to match the values
function updateUI() {
  updateUIFns.forEach((ui) => ui());
  console.log("The UI has been updated");
}


/* Game functions */
// Adds to the current project lines written
function writeCode() {
  gameState.project.linesWritten += Math.floor(1 * gameState.stats.codingEfficiency); // TODO: Player will have personal multiplier

  // Once the project is complete, start a new one
  if(gameState.project.linesWritten >= gameState.project.linesNeeded)
    newProject();

  updateUI();
}

function updateHydrationStatus() {
  // Update hydration status to match current percentage
  let status = Object.values(config.hydrationStatuses)[0]; // Fall-back to first
  let levels = Object.keys(config.hydrationStatuses).sort((a, b) => b - a);
  for(let i = 0; i < levels.length; i++) {
    const threshold = parseFloat(levels[i]);
    if(gameState.stats.hydrationLevel >= threshold) {
      status = config.hydrationStatuses[threshold];
      console.log(gameState.stats.hydrationLevel + " vs . " + threshold);
      break;
    }
  }
  gameState.stats.hydrationStatus = status;
}

// Manually hydrate the body a bit
function hydrate(amount) {
  gameState.stats.hydrationLevel += amount;
  updateHydrationStatus();
  updateUI();
}

// Loop function that slowly decrements players hydration level
function dehydrate(forceAll = false) {
  // Force dehydrate to min?
  const decrement = forceAll ? 100 : 0;// TODO: Standard dehydration value
  gameState.stats.hydrationLevel = Math.max(0, gameState.stats.hydrationLevel - decrement);

  updateHydrationStatus();
  updateUI();
}

// Begins a new project and advances project index
function newProject() {
  gameState.project.index++;
  console.log("New project has started: index " + gameState.project.index);

  gameState.project.title = generateProjectName();
  gameState.project.linesNeeded = config.initialLines * Math.pow(config.linesGrowthByProject, gameState.project.index);
  gameState.project.linesWritten = 0;
  updateUI();

  addTerminalEntry(`You started coding a new project called "${gameState.project.title}".`);
}


/* Setup */
bindElement('project-title', () => gameState.project.title);
bindElement('lines-written', () => gameState.project.linesWritten);
bindElement('lines-needed', () => gameState.project.linesNeeded);
bindElement('hydration-level', () => Math.round(gameState.stats.hydrationLevel * 100));
bindElement('hydration-status', () => gameState.stats.hydrationStatus);
bindElement('coding-efficiency', () => gameState.stats.codingEfficiency + "x");

bindButton('write-code', writeCode);
bindButton('drink-water', () => { hydrate(0.1); }); // LATER

bindElementToFn('write-code', (btn) => btn.classList.toggle('disabled', gameState.stats.codingEfficiency === 0));
bindElementToFn('coding-efficiency', (el) => el.classList.toggle('warning', gameState.stats.codingEfficiency === 0));

/* Welcome */
addTerminalEntry("Welcome to If You Were a Game Dev! A small indie side-project, courtesy of fffadedev.");
newProject();
dehydrate(true);
