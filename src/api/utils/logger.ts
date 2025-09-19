export class Logger {
  private context: string;

  constructor(context: string) {
    this.context = context;
  }

  private log(level: string, message: any): void {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [${level}] [${this.context}]: ${message}`);
  }

  error(message: any): void {
    this.log('ERROR', message);
  }

  warn(message: any): void {
    this.log('WARN', message);
  }

  info(message: any): void {
    this.log('INFO', message);
  }

  debug(message: any): void {
    this.log('DEBUG', message);
  }
}