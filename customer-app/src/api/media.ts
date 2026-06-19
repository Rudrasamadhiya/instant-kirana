/**
 * media-service  —  https://instant-kirana-media-service.vercel.app
 *
 * All routes require a valid JWT.
 * Storage backend: Firebase Storage (bucket: instant-kirana-app.firebasestorage.app)
 * Response shape: { url: string, path: string }
 *
 *   POST   /media/upload          — generic file upload → Firebase URL
 *   POST   /media/upload/product  — product image upload
 *   POST   /media/upload/store    — store banner upload
 *   DELETE /media/:path           — delete a Firebase Storage object by path
 *
 * Usage example (React Native with expo-image-picker):
 *
 *   const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: 'images' });
 *   if (!result.canceled) {
 *     const { data } = await uploadProductImage(result.assets[0].uri);
 *     const imageUrl = data.url;
 *   }
 */
import { api, MediaUploadResult } from './client';

/** Build a multipart FormData from a local file URI (React Native). */
function toFormData(uri: string, fieldName = 'file'): FormData {
  const fd = new FormData();
  const filename = uri.split('/').pop() ?? 'upload.jpg';
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : 'image/jpeg';
  // React Native's FormData accepts { uri, name, type } objects
  fd.append(fieldName, { uri, name: filename, type } as any);
  return fd;
}

/** Upload any file. Returns { url, path }. */
export const uploadFile = (uri: string) =>
  api.post<MediaUploadResult>('/media/upload', toFormData(uri), {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

/** Upload a product image. Returns { url, path }. */
export const uploadProductImage = (uri: string) =>
  api.post<MediaUploadResult>('/media/upload/product', toFormData(uri), {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

/** Upload a store banner image. Returns { url, path }. */
export const uploadStoreBanner = (uri: string) =>
  api.post<MediaUploadResult>('/media/upload/store', toFormData(uri), {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

/** Delete an uploaded image by its Firebase Storage path. */
export const deleteImage = (path: string) =>
  api.delete(`/media/${encodeURIComponent(path)}`);
