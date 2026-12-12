function InviteMessage({ text }: { text: string }) {
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <div className="w-full max-w-100 rounded-[10px] border border-[#e3e5e9] bg-white p-6 text-center dark:border-[#2c2c2c] dark:bg-[#0a0a0a]">
        <h1 className="text-sm font-semibold">Invitation</h1>
        <p className="mt-1.5 text-[13.5px] text-[#6b7280]">{text}</p>
      </div>
    </div>
  );
}

export default InviteMessage;
