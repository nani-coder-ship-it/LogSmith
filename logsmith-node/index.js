import axios from 'axios';

export class LogSmith {
  constructor({ apiKey, endpoint = 'http://localhost:5000/api/ingest', batchSize = 10, flushInterval = 5000 }) {
    this.apiKey = apiKey;
    this.endpoint = endpoint;
    this.batchSize = batchSize;
    this.flushInterval = flushInterval;
    this.queue = [];
    this.timer = null;

    if (!apiKey) {
      throw new Error('LogSmith requires an apiKey');
    }
  }

  log(level, message, meta = {}) {
    this.queue.push({ level, message, meta, timestamp: new Date().toISOString() });
    
    if (this.queue.length >= this.batchSize) {
      this.flush();
    } else if (!this.timer) {
      this.timer = setTimeout(() => this.flush(), this.flushInterval);
    }
  }

  info(message, meta) { this.log('info', message, meta); }
  warn(message, meta) { this.log('warn', message, meta); }
  error(message, meta) { this.log('error', message, meta); }
  debug(message, meta) { this.log('debug', message, meta); }
  fatal(message, meta) { this.log('fatal', message, meta); }

  async flush() {
    if (this.queue.length === 0) return;

    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    const logsToSend = [...this.queue];
    this.queue = [];

    try {
      await axios.post(this.endpoint, logsToSend, {
        headers: { 'x-api-key': this.apiKey }
      });
    } catch (error) {
      console.error('LogSmith: Failed to send logs', error.message);
      // Optional: re-queue failed logs
    }
  }
}
