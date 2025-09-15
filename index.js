const fs = require("fs").promises;
const readline = require("readline");

// ----------- Utility Functions -----------
async function getAllTasks() {
  try {
    const data = await fs.readFile("tasks.json", "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading tasks.json:", error.message);
    return [];
  }
}

async function saveTasks(tasks) {
  try {
    await fs.writeFile("tasks.json", JSON.stringify(tasks, null, 2));
  } catch (error) {
    console.error("Error saving tasks:", error.message);
  }
}

// ----------- Task Functions -----------
async function listTasks() {
  const tasks = await getAllTasks();
  if (tasks.length === 0) {
    console.log("\nNo tasks found.\n");
    return;
  }

  console.log("\nYour Tasks:");
  tasks.forEach((task, index) => {
    console.log(
      `${index + 1}. ${task.title} - ${task.status.toUpperCase()}`
    );
  });
  console.log("");
}

async function addTask(title, description) {
  const tasks = await getAllTasks();
  tasks.push({ title, description, status: "not completed" });
  await saveTasks(tasks);
  console.log(`\nTask "${title}" added successfully!\n`);
}

async function completeTask(title) {
  const tasks = await getAllTasks();
  const task = tasks.find((t) => t.title === title);

  if (!task) {
    console.log(`\nTask "${title}" not found.\n`);
    return;
  }

  task.status = "completed";
  await saveTasks(tasks);
  console.log(`\nTask "${title}" marked as completed!\n`);
}

// ----------- CLI Interface -----------
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function showMenu() {
  console.log("Choose an option:");
  console.log("1. List all tasks");
  console.log("2. Add a new task");
  console.log("3. Mark a task as completed");
  console.log("4. Exit");

  rl.question("Enter your choice: ", async (choice) => {
    switch (choice) {
      case "1":
        await listTasks();
        showMenu();
        break;
      case "2":
        rl.question("Enter task title: ", (title) => {
          rl.question("Enter task description: ", async (description) => {
            await addTask(title, description);
            showMenu();
          });
        });
        break;
      case "3":
        rl.question("Enter the title of the task to complete: ", async (title) => {
          await completeTask(title);
          showMenu();
        });
        break;
      case "4":
        console.log("Goodbye!");
        rl.close();
        break;
      default:
        console.log("\nInvalid choice. Please try again.\n");
        showMenu();
    }
  });
}

// Start CLI
showMenu();
