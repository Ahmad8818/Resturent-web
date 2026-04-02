import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService, UpdateProfilePayload } from '../services/user.service';

export const useProfile = (enabled = true) => {
  return useQuery({
    queryKey: ['userProfile'],
    queryFn: () => userService.getProfile(),
    staleTime: 15 * 60 * 1000, // 15 minutes, rarely changes inside a session
    enabled,
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => userService.updateProfile(payload),
    onSuccess: (updatedProfileData) => {
      // Update local cache optimistically or force a refetch
      queryClient.setQueryData(['userProfile'], updatedProfileData);
      // or queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    },
  });
};
