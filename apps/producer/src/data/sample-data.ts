export const sampleXrayData = {
  '66bb584d4ae73e488c30a072': {
    data: [
      [762, [51.339764, 12.339223833333334, 1.2038000000000002]],
      [1766, [51.33977733333333, 12.339211833333334, 1.531604]],
      [2763, [51.339782, 12.339196166666667, 2.13906]],
      [3760, [51.339795, 12.339180500000001, 2.7463200000000003]],
      [4764, [51.339808166, 12.339164833333333, 3.353496]],
    ],
    time: 1735683480000,
  },
};

export const generateRandomXrayData = (deviceId?: string) => {
  const devices = [
    '66bb584d4ae73e488c30a072',
    '66bb584d4ae73e488c30a073',
    '66bb584d4ae73e488c30a074',
    '66bb584d4ae73e488c30a075',
    '66bb584d4ae73e488c30a076',
  ];

  const selectedDeviceId =
    deviceId || devices[Math.floor(Math.random() * devices.length)];
  const dataPoints = Math.floor(Math.random() * 20) + 5; // 5-25 data points
  const baseTime = Date.now() - Math.floor(Math.random() * 86400000); // Random time within last 24h

  // Starting coordinates (somewhere in Germany)
  let lat = 51.339 + (Math.random() - 0.5) * 0.01;
  let lng = 12.339 + (Math.random() - 0.5) * 0.01;

  const data: [number, [number, number, number]][] = [];

  for (let i = 0; i < dataPoints; i++) {
    const timeOffset = i * (Math.random() * 2000 + 500); // 500-2500ms between points

    // Simulate movement
    lat += (Math.random() - 0.5) * 0.0001;
    lng += (Math.random() - 0.5) * 0.0001;

    // Random speed between 0.5 and 5.0
    const speed = Math.random() * 4.5 + 0.5;

    data.push([
      Math.floor(timeOffset),
      [
        parseFloat(lat.toFixed(9)),
        parseFloat(lng.toFixed(9)),
        parseFloat(speed.toFixed(6)),
      ],
    ]);
  }

  return {
    [selectedDeviceId]: {
      data,
      time: baseTime,
    },
  };
};
