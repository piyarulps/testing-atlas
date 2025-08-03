export enum LogType {
  ERROR,
  CONVERSION,
}

export class LogMessageEntity {
  constructor(public type: LogType, public message: any) {}
}
