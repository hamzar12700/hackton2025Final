export const uploadFileLocally = async (file: File): Promise<string> => {
  // Convert file to base64 for local storage
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

// Keep the old function name for backward compatibility
export const uploadToCloudinary = uploadFileLocally;

export const getFileType = (file: File): string => {
  return file.type;
};

export const isValidFileType = (file: File): boolean => {
  const validTypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
  ];
  return validTypes.includes(file.type);
};

export const getMaxFileSize = (): number => {
  return 10 * 1024 * 1024;
};
