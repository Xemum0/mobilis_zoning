import * as tf from "@tensorflow/tfjs";

class ZoningService {
  constructor(salesPoints, numZones) {
    // Normalize and validate input points
    this.salesPoints = salesPoints.filter((p) => {
      // Handle both lowercase and uppercase property names
      const lat = parseFloat(p.latitude );
      const lng = parseFloat(p.longitude);
      return p && !isNaN(lat) && !isNaN(lng);
    });

    if (this.salesPoints.length === 0) {
      throw new Error("No valid sales points available for clustering.");
    }

    this.numZones = numZones;
    this.colors = this.generateDistinctColors(numZones);
  }

  generateDistinctColors(count) {
    return Array.from(
      { length: count },
      (_, i) => `hsl(${((i * 360) / count) % 360}, 70%, 50%)`
    );
  }

  initializeCentroids() {
    const points = this.salesPoints.map((p) => [
      parseFloat(p.latitude || p.Latitude),
      parseFloat(p.longitude || p.Longitude),
    ]);

    if (points.length === 0) {
      throw new Error("No valid points to initialize centroids.");
    }

    const pointsTensor = tf.tensor2d(points);
    const initialCentroids = this.kmeansPlusPlusInitialization(
      pointsTensor,
      this.numZones
    );
    return initialCentroids.arraySync();
  }

  kmeansPlusPlusInitialization(points, k) {
    const firstCentroidIndex = Math.floor(Math.random() * points.shape[0]);
    let centroids = tf.gather(points, [firstCentroidIndex]);

    for (let i = 1; i < k; i++) {
      const distances = tf.tidy(() =>
        tf.min(
          tf.sum(
            tf.square(tf.sub(points.expandDims(1), centroids.expandDims(0))),
            -1
          ),
          -1
        )
      );

      const distProbs = tf.div(distances, tf.sum(distances));
      const cumProbs = tf.cumsum(distProbs);

      const rand = Math.random();
      const newCentroidIndex = tf
        .argMax(tf.greater(cumProbs, rand))
        .dataSync()[0];

      centroids = tf.concat(
        [centroids, tf.gather(points, [newCentroidIndex])],
        0
      );
    }

    return centroids;
  }

  assignPointsToClusters(centroids) {
    const points = this.salesPoints.map((p) => [
      parseFloat(p.latitude || p.Latitude),
      parseFloat(p.longitude || p.Longitude),
    ]);

    if (points.length === 0 || centroids.length === 0) {
      throw new Error("No valid points or centroids to assign clusters.");
    }

    const pointsTensor = tf.tensor2d(points);
    const centroidsTensor = tf.tensor2d(centroids);

    const expandedPoints = pointsTensor.expandDims(1);
    const expandedCentroids = centroidsTensor.expandDims(0);

    const distances = tf.sum(
      tf.square(tf.sub(expandedPoints, expandedCentroids)),
      -1
    );
    const assignments = tf.argMin(distances, -1);

    const clusterAssignments = assignments.dataSync();
    const clusters = Array.from({ length: this.numZones }, () => []);

    clusterAssignments.forEach((clusterIndex, pointIndex) => {
      clusters[clusterIndex].push({
        index: pointIndex,
        point: this.salesPoints[pointIndex],
      });
    });

    return clusters;
  }

  calculateNewCentroids(clusters) {
    return clusters.map((cluster) => {
      if (cluster.length === 0) return [0, 0];

      const sum = cluster.reduce(
        (acc, item) => {
          const lat = parseFloat(item.point.latitude || item.point.Latitude);
          const lng = parseFloat(item.point.longitude || item.point.Longitude);
          return [acc[0] + lat, acc[1] + lng];
        },
        [0, 0]
      );

      return [sum[0] / cluster.length, sum[1] / cluster.length];
    });
  }

  async calculateZones() {
    try {
      let centroids = this.initializeCentroids();
      let clusters;
      let iteration = 0;
      const maxIterations = 100;
      const minShift = 0.0001;

      do {
        clusters = this.assignPointsToClusters(centroids);
        const newCentroids = this.calculateNewCentroids(clusters);

        // Calculate centroid shift
        const shift = Math.max(
          ...centroids.map((centroid, i) =>
            Math.sqrt(
              Math.pow(centroid[0] - newCentroids[i][0], 2) +
                Math.pow(centroid[1] - newCentroids[i][1], 2)
            )
          )
        );

        if (shift < minShift) break;
        centroids = newCentroids;
      } while (++iteration < maxIterations);

      return this.formatZones(clusters);
    } catch (error) {
      throw new Error(`Clustering failed: ${error.message}`);
    }
  }

  formatZones(clusters) {
    return clusters
      .map((cluster, index) => ({
        id: `zone-${index + 1}`,
        label: `Zone ${index + 1}`,
        color: this.colors[index],
        points: cluster.map((item) => ({
          latitude: parseFloat(item.point.latitude || item.point.Latitude),
          longitude: parseFloat(item.point.longitude || item.point.Longitude),
          name: item.point.name || item.point["nom du point de vente"],
        })),
        count: cluster.length,
      }))
      .filter((zone) => zone.count > 0);
  }
}

export default ZoningService;
