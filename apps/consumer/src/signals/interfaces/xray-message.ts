export interface XrayMessage {
  [deviceId: string]: {
    data: Array<[number, [number, number, number]]>;
    time: number;
  };
}
