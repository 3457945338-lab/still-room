module.exports = {
  apps: [
    {
      name: "stillroom",
      script: "./server.js",
      cwd: "/opt/stillroom",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "300M",
      env: {
        NODE_ENV: "production",
        PORT: 4178,
        MAX_ROOM_CLIENTS: 40,
        MAX_TOTAL_CLIENTS: 400,
        PUBLIC_CHAT_MODE: "free",
        ASSET_BASE_URL: ""
      },
      out_file: "/opt/stillroom/logs/out.log",
      error_file: "/opt/stillroom/logs/err.log",
      merge_logs: true,
      time: true
    }
  ]
};
