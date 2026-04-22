import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';
import Project from '../models/project.model.js';
import Session from '../models/session.model.js';
import Task from '../models/task.model.js';
dotenv.config();

const users = [
  { name: 'Alex Rivera', email: 'alex@devboard.com', password: 'password123' },
  { name: 'Sarah Chen', email: 'sarah@devboard.com', password: 'password123' },
  { name: 'Marcus Forge', email: 'marcus@devboard.com', password: 'password123' }
];

const projectTemplates = [
  { name: 'Titan Core', description: 'Enterprise CMS built with Next.js and MongoDB.', color: '#6366f1', tech: ['Next.js', 'MongoDB', 'React'] },
  { name: 'Neural Flow', description: 'Python-based AI playground for neural network visualization.', color: '#ec4899', tech: ['Python', 'TensorFlow', 'D3.js'] },
  { name: 'QuickBit', description: 'High-performance Go Microservices for real-time data.', color: '#10b981', tech: ['Go', 'Redis', 'Docker'] },
  { name: 'Nova Mobile', description: 'Cross-platform productivity app for developers.', color: '#06b6d4', tech: ['React Native', 'Firebase'] },
  { name: 'Legacy Refactor', description: 'Optimizing and documenting a 5-year-old codebase.', color: '#f59e0b', tech: ['JavaScript', 'Jest'] }
];

const taskTypes = ['feature', 'bug', 'refactor', 'learning', 'review'];
const techKeywords = ['Redux', 'API', 'Layout', 'Docker', 'Auth', 'Query', 'State', 'Dashboard', 'Middleware', 'Style'];

const seed = async () => {
  try {
    console.log('--- Connecting to Database ---');
    await mongoose.connect(process.env.MONGODB_URL);
    console.log('Connected.');

    console.log('--- Clearing Existing Data ---');
    await User.deleteMany({});
    await Project.deleteMany({});
    await Session.deleteMany({});
    await Task.deleteMany({});
    console.log('Cleared.');

    const hashedPassword = await bcrypt.hash('password123', 10);

    for (const u of users) {
      console.log(`\nCreating User: ${u.name}...`);
      const user = await User.create({
        name: u.name,
        email: u.email,
        password: hashedPassword
      });
      for (const p of projectTemplates) {
        const project = await Project.create({
          user_id: user._id,
          name: p.name,
          description: p.description,
          tech_stack: p.tech,
          color: p.color,
          status: Math.random() > 0.2 ? 'active' : 'completed'
        });
        console.log(`  Seeding project: ${project.name}`);
        const totalSessions = 15 + Math.floor(Math.random() * 20); // 15-35 sessions per project
        
        for (let i = 0; i < totalSessions; i++) {
          const daysAgo = Math.floor(Math.random() * 90);
          const date = new Date();
          date.setDate(date.getDate() - daysAgo);
          date.setHours(9 + Math.floor(Math.random() * 8), Math.floor(Math.random() * 60));

          const duration = 30 + Math.floor(Math.random() * 210); // 30m to 4h
          const mood = 3 + Math.floor(Math.random() * 3); // 3-5 mood

          const session = await Session.create({
            user_id: user._id,
            project_id: project._id,
            date,
            duration_minutes: duration,
            mood,
            notes: `Worked on ${techKeywords[Math.floor(Math.random() * techKeywords.length)]} integration and fixed a few ${taskTypes[Math.floor(Math.random() * taskTypes.length)]}s.`
          });
          const numTasks = 2 + Math.floor(Math.random() * 3);
          for (let j = 0; j < numTasks; j++) {
            await Task.create({
              session_id: session._id,
              title: `${techKeywords[Math.floor(Math.random() * techKeywords.length)]} ${taskTypes[Math.floor(Math.random() * taskTypes.length)]}`,
              type: taskTypes[Math.floor(Math.random() * taskTypes.length)],
              completed: Math.random() > 0.3
            });
          }
        }
      }
    }

    console.log('\n--- Seeding Completed Successfully ---');
    console.log('Created 3 Users');
    console.log('Created 15 Projects');
    console.log('Created ~400 Sessions and ~1000 Tasks');
    process.exit(0);
  } catch (error) {
    console.error('Seeding Failed:', error);
    process.exit(1);
  }
};

seed();
