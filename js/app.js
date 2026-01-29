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
    codingEfficiency: 1.0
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

// Attachs a UI element (HTML) to the game stats
const updateUIFns = [];
function bindElement(elementId, getStat) {
  const el = document.getElementById(elementId);
  if (el) {
    updateUIFns.push(() => {
      const newVal = getStat();
      // Only update the DOM if the value actually changed (saves CPU)
      if (el.innerHTML !== newVal.toString()) {
        el.innerHTML = newVal;
      }
    });
  } else {
    console.warn(`Could not find element: ${elementId}`);
  }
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
  gameState.project.linesWritten++;
  updateUI();
}

// Begins a new project and advances project index
function newProject() {
  gameState.project.index++;
  gameState.project.title = generateProjectName();
  gameState.project.linesNeeded = 100;
  gameState.project.linesWritten = 0;
  updateUI();
}


/* Setup */
bindElement('project-title', () => gameState.project.title);
bindElement('lines-written', () => gameState.project.linesWritten);
bindElement('lines-needed', () => gameState.project.linesNeeded);
bindElement('hydration-level', () => gameState.stats.hydrationLevel);
bindElement('hydration-status', () => gameState.stats.hydrationStatus);
bindElement('coding-efficiency', () => gameState.stats.codingEfficiency);

bindButton('write-code', writeCode);

newProject();
addTerminalEntry("Welcome to If You Were a Game Dev! A small indie side-project, courtesy of fffadedev.");
addTerminalEntry("To begin, start coding a project by pressing 'Write Code'.");
