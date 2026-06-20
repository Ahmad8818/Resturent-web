export enum LogLevel {
    INFO = 'INFO',
    WARN = 'WARN',
    ERROR = 'ERROR',
    DEBUG = 'DEBUG',
}

class Logger {
    private isProduction: boolean;

    constructor() {
        this.isProduction = process.env.NODE_ENV === 'production';
    }

    private log(level: LogLevel, message: string, meta?: Record<string, any>) {
        const timestamp = new Date().toISOString();
        const payload = {
            timestamp,
            level,
            message,
            ...meta,
        };

        if (this.isProduction) {
            console.log(JSON.stringify(payload));
        } else {
            const colorMap = {
                [LogLevel.INFO]: '\x1b[32m', // Green
                [LogLevel.WARN]: '\x1b[33m', // Yellow
                [LogLevel.ERROR]: '\x1b[31m', // Red
                [LogLevel.DEBUG]: '\x1b[34m', // Blue
            };
            const color = colorMap[level] || '\x1b[37m';
            const reset = '\x1b[0m';
            console.log(
                `[${timestamp}] ${color}${level}${reset}: ${message}`,
                meta ? JSON.stringify(meta, null, 2) : ''
            );
        }
    }

    info(message: string, meta?: Record<string, any>) {
        this.log(LogLevel.INFO, message, meta);
    }

    warn(message: string, meta?: Record<string, any>) {
        this.log(LogLevel.WARN, message, meta);
    }

    error(message: string, meta?: Record<string, any>) {
        this.log(LogLevel.ERROR, message, meta);
    }

    debug(message: string, meta?: Record<string, any>) {
        if (!this.isProduction) {
            this.log(LogLevel.DEBUG, message, meta);
        }
    }
}

export const logger = new Logger();
export default logger;
