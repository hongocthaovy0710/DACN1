module.exports = {
  apps: [
    {
      name: "tripbuddy-backend",
      script: "src/index.js",
      cwd: "./server",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "production",
        PORT: 5000,
      },
    },
    {
      name: "tripbuddy-client",
      script: "node_modules/vite/bin/vite.js",
      args: "preview --host 0.0.0.0 --port 5173",
      cwd: "./",
      autorestart: true,
      env: {
        NODE_ENV: "production",
      },
    },
    {
      name: "tripbuddy-admin",
      script: "node_modules/vite/bin/vite.js",
      args: "preview --host 0.0.0.0 --port 5174",
      cwd: "./admin",
      autorestart: true,
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};
