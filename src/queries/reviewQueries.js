import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { reviewService } from '@/services/reviewService'


export const useProductReviews = (productId) => {
  return useQuery({
    queryKey: ['reviews', productId],
    queryFn: () => reviewService.getByProduct(productId),
    enabled: !!productId,
  })
}

export const useAllReviews = (params) => {
  return useQuery({
    queryKey: ['reviews', params],
    queryFn: () => reviewService.getAll(params),
  })
}


export const useCreateReview = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: reviewService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] })
    },
  })
}


export const useDeleteReview = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: reviewService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] })
    },
  })
}