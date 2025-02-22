class PathOptimizationService {
  constructor(points) {
    if (!points || !Array.isArray(points) || points.length === 0) {
      throw new Error("Invalid points array provided");
    }

    // Validate and normalize input points
    this.points = points
      .map((point) => {
        const latitude = parseFloat(point.latitude);
        const longitude = parseFloat(point.longitude);

        if (isNaN(latitude) || isNaN(longitude)) {
          return null;
        }

        return {
          latitude,
          longitude,
          name: point.name || "",
          original: point,
        };
      })
      .filter(
        (point) =>
          point !== null &&
          point.latitude >= 18.96 &&
          point.latitude <= 37.09 &&
          point.longitude >= -4.67 &&  
          point.longitude <= 10.99     

      );

    if (this.points.length === 0) {
      throw new Error("No valid points remain after filtering");
    }

    this.distances = this.calculateDistanceMatrix();
  }

  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  toRad(value) {
    return (value * Math.PI) / 180;
  }

  calculateDistanceMatrix() {
    const matrix = Array(this.points.length)
      .fill(null)
      .map(() => Array(this.points.length).fill(0));

    for (let i = 0; i < this.points.length; i++) {
      for (let j = i + 1; j < this.points.length; j++) {
        const distance = this.calculateDistance(
          this.points[i].latitude,
          this.points[i].longitude,
          this.points[j].latitude,
          this.points[j].longitude
        );
        matrix[i][j] = distance;
        matrix[j][i] = distance;
      }
    }

    return matrix;
  }

  findInitialRoute() {
    const startIndex = Math.floor(Math.random() * this.points.length);
    const visited = new Set([startIndex]);
    const route = [startIndex];

    // Find nearest neighbor path
    while (visited.size < this.points.length) {
      let currentIndex = route[route.length - 1];
      let minDist = Infinity;
      let nextIndex = -1;

      for (let i = 0; i < this.points.length; i++) {
        if (!visited.has(i)) {
          const dist = this.distances[currentIndex][i];
          if (dist < minDist) {
            minDist = dist;
            nextIndex = i;
          }
        }
      }

      if (nextIndex === -1) break;
      route.push(nextIndex);
      visited.add(nextIndex);
    }

    return route;
  }

  improve2Opt(route) {
    let currentTemp = 100;
    const coolingRate = 0.995;
    const minTemp = 0.01;
    let currentRoute = [...route];
    let bestRoute = [...route];
    let currentDistance = this.calculateTotalDistance(currentRoute);
    let bestDistance = currentDistance;

    while (currentTemp > minTemp) {
      // Generate random indices for 2-opt swap
      const i = 1 + Math.floor(Math.random() * (route.length - 2));
      const j = i + 1 + Math.floor(Math.random() * (route.length - i - 1));

      const newRoute = this.swap2Opt([...currentRoute], i, j);
      const newDistance = this.calculateTotalDistance(newRoute);

      // Accept if better, or with probability based on temperature
      const acceptanceProbability = Math.exp(
        (currentDistance - newDistance) / currentTemp
      );

      if (
        newDistance < currentDistance ||
        Math.random() < acceptanceProbability
      ) {
        currentRoute = newRoute;
        currentDistance = newDistance;

        if (newDistance < bestDistance) {
          bestRoute = newRoute;
          bestDistance = newDistance;
        }
      }

      currentTemp *= coolingRate;
    }

    return bestRoute;
  }

  swap2Opt(route, i, j) {
    return [
      ...route.slice(0, i),
      ...route.slice(i, j + 1).reverse(),
      ...route.slice(j + 1),
    ];
  }

  calculateTotalDistance(route) {
    let total = 0;
    for (let i = 0; i < route.length - 1; i++) {
      total += this.distances[route[i]][route[i + 1]];
    }
    // Add distance back to start
    if (route.length > 0) {
      total += this.distances[route[route.length - 1]][route[0]];
    }
    return total;
  }

  async optimizePath() {
    try {
      let bestRoute = null;
      let bestDistance = Infinity;

      // Generate multiple initial routes and pick the best
      for (let i = 0; i < 5; i++) {
        const initialRoute = this.findInitialRoute();
        const improvedRoute = this.improve2Opt(initialRoute);
        const distance = this.calculateTotalDistance(improvedRoute);

        if (distance < bestDistance) {
          bestRoute = improvedRoute;
          bestDistance = distance;
        }
      }

      if (!bestRoute) {
        throw new Error("Failed to generate valid route");
      }

      // Convert indices back to points and create cycle
      const path = bestRoute.map((index) => ({
        ...this.points[index].original,
        latitude: this.points[index].latitude,
        longitude: this.points[index].longitude,
      }));

      // Add the starting point to the end to complete the cycle
      path.push({
        ...this.points[bestRoute[0]].original,
        latitude: this.points[bestRoute[0]].latitude,
        longitude: this.points[bestRoute[0]].longitude,
      });

      return path;
    } catch (error) {
      console.error("Path optimization error:", error);
      throw new Error(`Path optimization failed: ${error.message}`);
    }
  }
}

export default PathOptimizationService;
