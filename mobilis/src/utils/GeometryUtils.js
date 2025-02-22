// Graham Scan implementation for convex hull
class GeometryUtils {
  static grahamScan(points) {
    if (points.length < 3) return points;

    // Find the bottommost point (and leftmost if tied)
    let bottomPoint = points[0];
    for (let i = 1; i < points.length; i++) {
      if (
        points[i].latitude < bottomPoint.latitude ||
        (points[i].latitude === bottomPoint.latitude &&
          points[i].longitude < bottomPoint.longitude)
      ) {
        bottomPoint = points[i];
      }
    }

    // Sort points based on polar angle and distance from bottom point
    const sortedPoints = points
      .filter((p) => p !== bottomPoint)
      .sort((a, b) => {
        const angleA = Math.atan2(
          a.latitude - bottomPoint.latitude,
          a.longitude - bottomPoint.longitude
        );
        const angleB = Math.atan2(
          b.latitude - bottomPoint.latitude,
          b.longitude - bottomPoint.longitude
        );
        if (angleA === angleB) {
          // If angles are equal, sort by distance from bottom point
          const distA = Math.hypot(
            a.latitude - bottomPoint.latitude,
            a.longitude - bottomPoint.longitude
          );
          const distB = Math.hypot(
            b.latitude - bottomPoint.latitude,
            b.longitude - bottomPoint.longitude
          );
          return distA - distB;
        }
        return angleA - angleB;
      });

    // Initialize stack with first three points
    const hull = [bottomPoint];
    for (const point of sortedPoints) {
      while (
        hull.length >= 2 &&
        !this.isLeftTurn(hull[hull.length - 2], hull[hull.length - 1], point)
      ) {
        hull.pop();
      }
      hull.push(point);
    }

    return hull;
  }

  static isLeftTurn(p1, p2, p3) {
    return (
      (p2.longitude - p1.longitude) * (p3.latitude - p1.latitude) -
        (p2.latitude - p1.latitude) * (p3.longitude - p1.longitude) >
      0
    );
  }

  static expandHull(points, scale = 1.1) {
    if (points.length < 3) return points;

    // Find centroid
    const centroid = points.reduce(
      (acc, p) => ({
        latitude: acc.latitude + p.latitude / points.length,
        longitude: acc.longitude + p.longitude / points.length,
      }),
      { latitude: 0, longitude: 0 }
    );

    // Expand points outward from centroid
    return points.map((p) => ({
      latitude: centroid.latitude + (p.latitude - centroid.latitude) * scale,
      longitude:
        centroid.longitude + (p.longitude - centroid.longitude) * scale,
    }));
  }

  static smoothHull(points, segments = 20) {
    if (points.length < 3) return points;

    const result = [];
    for (let i = 0; i < points.length; i++) {
      const p1 = points[i];
      const p2 = points[(i + 1) % points.length];

      // Add the current point
      result.push(p1);

      // Add intermediate points
      for (let j = 1; j < segments; j++) {
        const t = j / segments;
        result.push({
          latitude: p1.latitude * (1 - t) + p2.latitude * t,
          longitude: p1.longitude * (1 - t) + p2.longitude * t,
        });
      }
    }

    return result;
  }
}

export default GeometryUtils;
