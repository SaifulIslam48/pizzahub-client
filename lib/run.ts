import { toast } from "sonner";
export async function act<T>(fn: () => Promise<T>, success?: string): Promise<T | null> {
  try {
    const result = await fn();
    if (success) toast.success(success);
    return result;
  } catch (e) {
    toast.error((e as Error).message || "Something went wrong");
    return null;
  }
}
