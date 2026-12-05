import { useBranchContext } from '@/context/BranchContext';

export function useBranch() {
  const context = useBranchContext();
  
  // Calculate distance between user and a branch (Haversine formula)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Radius of the Earth in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in km
  };

  const getBranchesWithDistance = (): Array<(typeof context.branches)[number] & { distance?: number }> => {
    const safeBranches = context.branches ?? [];
    if (!context.userCoords) return safeBranches;
    
    return [...safeBranches].map((branch) => {
      const location = branch.location;
      if (
        !location ||
        typeof location.latitude !== 'number' ||
        typeof location.longitude !== 'number'
      ) {
        return {
          ...branch,
          distance: undefined,
        };
      }

      const distance = calculateDistance(
        context.userCoords!.latitude,
        context.userCoords!.longitude,
        location.latitude,
        location.longitude
      );

      return {
        ...branch,
        distance: parseFloat(distance.toFixed(1)),
      };
    }).sort((a, b) => (a.distance || 0) - (b.distance || 0));
  };

  return {
    ...context,
    branchesWithDistance: getBranchesWithDistance()
  };
}
