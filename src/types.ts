export type VectorRecord = {
  id: number;
  text: string;
  vector?: number[];
  similarity?: number;
  distance?: number;
};

export type LogEntry = {
  id: number;
  timestamp: string;
  type: "info" | "success" | "error" | "result";
  message: string;
};
