"use client";

const ProfilePhoto = ({
  name,
  email,
  image,
}: {
  name: string;
  email: string;
  image: string | null;
}) => {
  return (
    <div className="rounded-[10px] border border-[#e3e5e9] bg-white p-4 dark:border-[#2c2c2c] dark:bg-[#0a0a0a]">
      <h2 className="mb-3 text-sm font-semibold">Profile photo</h2>

      <div className="flex flex-wrap items-center gap-3.5">
        {image ? (
          <img
            src={image}
            alt={name}
            className="h-16 w-16 rounded-full border border-[#e3e5e9] object-cover dark:border-[#2c2c2c]"
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#1d4f9c] text-lg font-medium text-white">
            {name?.charAt(0).toUpperCase()}
          </div>
        )}

        <div>
          <p className="text-[13.5px] font-medium">{name}</p>
          <p className="text-[12.5px] text-[#6b7280]">{email}</p>
          <p className="mt-0.5 text-[11.5px] text-[#9ca3af]">
            JPG or PNG, max 2 MB
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <label className="cursor-pointer rounded-md bg-[#1d4f9c] px-3 py-1.5 text-[12.5px] font-medium text-white">
            Upload photo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              // onChange={(e) => handleUpload(e.target.files[0])}
            />
          </label>

          <button
            type="button"
            // onClick={handleRemove}
            className="cursor-pointer rounded-md border border-[#d7dae0] px-3 py-1.5 text-[12.5px] text-[#6b7280] hover:border-[#dc2626] hover:text-[#dc2626] dark:border-[#2c2c2c]"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePhoto;
