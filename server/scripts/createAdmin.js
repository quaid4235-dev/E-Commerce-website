const readline = require('readline');
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config();

const parseCliArgs = () => {
  const args = {};
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith('--name=')) args.name = arg.slice(7);
    if (arg.startsWith('--email=')) args.email = arg.slice(8);
    if (arg.startsWith('--password=')) args.password = arg.slice(11);
  }
  return args;
};

const promptInput = (question, rl) =>
  new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer.trim()));
  });

const createAdminUser = async () => {
  const cli = parseCliArgs();
  let name = cli.name || process.env.ADMIN_NAME;
  let email = cli.email || process.env.ADMIN_EMAIL;
  let password = cli.password || process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    try {
      if (!name) name = await promptInput('Admin Full Name: ', rl);
      if (!email) email = await promptInput('Admin Email: ', rl);
      if (!password) password = await promptInput('Admin Password (min 6 chars): ', rl);
    } finally {
      rl.close();
    }
  }

  if (!name || name.length < 2) {
    console.error('Error: Admin name must be at least 2 characters.');
    process.exit(1);
  }

  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    console.error('Error: Valid admin email is required.');
    process.exit(1);
  }

  if (!password || password.length < 6) {
    console.error('Error: Admin password must be at least 6 characters.');
    process.exit(1);
  }

  try {
    await connectDB();

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });

    if (existing) {
      existing.name = name.trim();
      existing.password = password;
      existing.role = 'admin';
      await existing.save();
      console.log(`Updated existing account "${normalizedEmail}" with administrator privileges.`);
    } else {
      await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password,
        role: 'admin',
      });
      console.log(`Created administrator account successfully: ${normalizedEmail}`);
    }

    process.exit(0);
  } catch (error) {
    console.error('Failed to create administrator:', error.message);
    process.exit(1);
  }
};

createAdminUser();
