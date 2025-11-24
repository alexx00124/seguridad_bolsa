export class PerformanceMetrics {
  static start(label) {
    console.time(`⏱️ ${label}`);
    return Date.now();
  }

  static end(label, startTime) {
    console.timeEnd(`⏱️ ${label}`);
    const duration = Date.now() - startTime;
    console.log(`📊 ${label} tomó ${duration}ms`);
    return duration;
  }
}
