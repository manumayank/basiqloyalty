// components/forms/FormImageUploader.jsx
import { useEffect, useState } from "react";

export default function FormImageUploader({
  label,
  name,
  setValue,        // required - from react-hook-form
  uploadedImage,   // optional preview URL string (existing image for edit mode)
  error,
  required = false,
  accept = "image/*",
  showFileName = false,
}) {
  const [image, setImage] = useState(null);

  // Cleanup previous object URL to avoid memory leak
  useEffect(() => {
    return () => {
      if (image?.preview && image?.isObjectURL) {
        URL.revokeObjectURL(image.preview);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // If parent passes an uploadedImage URL (edit mode), show preview
  useEffect(() => {
    if (uploadedImage) {
      // show remote URL preview (not an object URL)
      setImage({ preview: uploadedImage, isObjectURL: false, name: uploadedImage });
    }
  }, [uploadedImage]);

  const handleImageUpload = (e) => {
    const file = e?.target?.files?.[0];
    if (!file) return;

    // revoke previous objectURL if any
    if (image?.preview && image?.isObjectURL) {
      URL.revokeObjectURL(image.preview);
    }

    const objectUrl = URL.createObjectURL(file);

    setImage({
      file,
      preview: objectUrl,
      isObjectURL: true,
      name: file.name,
    });

    // Put the file into react-hook-form (so data in onSubmit will include the File)
    setValue(name, file, { shouldValidate: true, shouldDirty: true });
  };

  const handleRemoveImage = () => {
    // revoke object URL if created
    if (image?.preview && image?.isObjectURL) {
      URL.revokeObjectURL(image.preview);
    }
    setImage(null);
    // clear the form value
    setValue(name, null, { shouldValidate: true, shouldDirty: true });
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-medium">{label}{required ? " *" : ""}</label>

      {!image ? (
        <label className="cursor-pointer border-2 border-dashed p-6 rounded-lg text-muted-foreground bg-section-background hover:bg-background">
          <span>Click to upload image</span>
          <input
            type="file"
            accept={accept}
            className="hidden"
            onChange={handleImageUpload}
          />
        </label>
      ) : (
        <div className="relative inline-block">
          <img
            src={image.preview}
            alt="Uploaded Preview"
            className="w-40 h-40 object-cover rounded-lg border"
          />
          {showFileName && image.name && (
            <div className="text-xs mt-1 truncate max-w-40">{image.name}</div>
          )}
          <button
            type="button"
            onClick={handleRemoveImage}
            className="absolute top-1 right-1 bg-red-500 text-white px-2 py-1 rounded text-sm"
          >
            ✕
          </button>
        </div>
      )}

      {error && <p className="text-xs text-red-500">{error.message}</p>}
    </div>
  );
}


// components/forms/FormImageUploader.jsx
// import { useEffect, useState } from "react";

// export default function FormImageUploader({
//   label,
//   name,
//   setValue,        // required
//   uploadedImage,   // optional URL string
//   error,
//   required = false,
// }) {
//   const [image, setImage] = useState(null);

//   useEffect(() => {
//     if (uploadedImage) {
//       setImage({ preview: uploadedImage });
//       // if you want to set a value from URL you can keep it null or skip
//     }
//   }, [uploadedImage]);

//   const handleImageUpload = (e) => {
//     const file = e?.target?.files?.[0];
//     if (!file) return;

//     setImage({
//       file,
//       preview: URL.createObjectURL(file),
//     });

//     // Put the file into react-hook-form
//     setValue(name, file, { shouldValidate: true });
//   };

//   const handleRemoveImage = () => {
//     setImage(null);
//     setValue(name, null, { shouldValidate: true });
//   };

//   return (
//     <div className="flex flex-col gap-2">
//       <label className="text-xs font-medium">{label}{required ? " *" : ""}</label>

//       {!image ? (
//         <label className="cursor-pointer border-2 border-dashed p-6 rounded-lg text-muted-foreground bg-section-background hover:bg-background">
//           <span>Click to upload image</span>
//           <input
//             type="file"
//             accept="image/*"
//             className="hidden"
//             onChange={handleImageUpload}
//           />
//         </label>
//       ) : (
//         <div className="relative inline-block">
//           <img
//             src={image.preview}
//             alt="Uploaded Preview"
//             className="w-40 h-40 object-cover rounded-lg border"
//           />
//           <button
//             type="button"
//             onClick={handleRemoveImage}
//             className="absolute top-1 right-1 bg-red-500 text-white px-2 py-1 rounded text-sm"
//           >
//             ✕
//           </button>
//         </div>
//       )}

//       {error && <p className="text-xs text-red-500">{error.message}</p>}
//     </div>
//   );
// }




// import { useEffect, useState } from "react";

// export default function FormImageUploader({ setSelectedImage, uploadedImage }) {
//   const [image, setImage] = useState(null);

//   useEffect(() => {
//     if (uploadedImage) {
//       setImage({ preview: uploadedImage });
//     }
//   }, [uploadedImage]);

//   const handleImageUpload = (e) => {
//     const file = e?.target?.files?.[0];
//     if (!file) return;

//     setImage({
//       file,
//       preview: URL.createObjectURL(file),
//     });

//     setSelectedImage(file);
//   };

//   const handleRemoveImage = () => {
//     setImage(null);
//     setSelectedImage(null);
//   };

//   return !image ? (
//     <label className="cursor-pointer border-2 border-dashed p-6 rounded-lg text-muted-foreground bg-section-background hover:bg-background">
//       <span>Click to upload image</span>
//       <input
//         type="file"
//         accept="image/*"
//         className="hidden"
//         onChange={handleImageUpload}
//       />
//     </label>
//   ) : (
//     <div className="relative">
//       <img
//         src={image.preview}
//         alt="Uploaded Preview"
//         className="w-40 h-40 object-cover rounded-lg border"
//       />
//       <button
//         onClick={handleRemoveImage}
//         className="absolute top-1 right-1 bg-red-500 text-white px-2 py-1 rounded text-sm"
//       >
//         ✕
//       </button>
//     </div>
//   );
// }
