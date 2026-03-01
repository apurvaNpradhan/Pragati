import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Camera, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { getImageUrl } from "@/lib/get-r2-image-url";
import { uploadImagePresigned } from "@/lib/upload-presigned";
import { cn } from "@/lib/utils";
import { useModal } from "@/stores/modal-store";
import { queryClient } from "@/utils/trpc";

const newWorkspaceSchema = z.object({
	name: z.string().min(2, {
		message: "Workspace name must be at least 2 characters.",
	}),
	slug: z.string().min(2, {
		message: "Slug must be at least 2 characters.",
	}),
	logo: z.string().optional(),
});

type NewWorkspaceValues = z.infer<typeof newWorkspaceSchema>;

export default function NewWorkspaceModal() {
	const { close, setDirty } = useModal();
	const { mutateAsync: upload } = useMutation({
		mutationFn: (file: File) => uploadImagePresigned(file),
	});
	const _navigate = useNavigate();
	const [loadingLogo, setLoadingLogo] = useState(false);
	const form = useForm<NewWorkspaceValues>({
		resolver: zodResolver(newWorkspaceSchema),
		defaultValues: {
			name: "",
			slug: "",
			logo: "",
		},
	});

	useEffect(() => {
		setDirty(form.formState.isDirty);
	}, [form.formState.isDirty, setDirty]);
	const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		setLoadingLogo(true);
		try {
			const { key } = await upload(file);
			form.setValue("logo", key);
		} catch (_error) {
			toast.error("Failed to upload logo");
		} finally {
			setLoadingLogo(false);
		}
	};
	async function onSubmit(values: NewWorkspaceValues) {
		const { data, error } = await authClient.organization.create({
			name: values.name,
			logo: values.logo,
			slug: values.slug,
		});

		if (error) {
			toast.error(error.message);
			return;
		}

		await authClient.organization.setActive({
			organizationId: data.id,
		});

		await queryClient.invalidateQueries();

		toast.success("Workspace created successfully");
		close();

		_navigate({
			to: "/$slug/home",
			params: { slug: data.slug },
		});
	}

	return (
		<div className="flex flex-col gap-6 p-1">
			<DialogHeader>
				<DialogTitle>Create a new workspace</DialogTitle>
			</DialogHeader>
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="flex flex-col gap-4"
			>
				<div className="flex flex-row items-center gap-2">
					<div className="group relative cursor-pointer">
						<Avatar className="h-10 w-10 rounded-md">
							<AvatarImage
								src={getImageUrl(form.getValues("logo") || "")}
								className="rounded-md"
							/>
							<AvatarFallback className="rounded-md text-lg">
								{form.getValues("name")?.charAt(0) || "U"}
							</AvatarFallback>
						</Avatar>
						<label
							htmlFor="avatar-upload"
							className={cn(
								"absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-background-foreground/40 opacity-0 transition-opacity group-hover:opacity-100",
								loadingLogo && "cursor-not-allowed opacity-100",
							)}
						>
							{loadingLogo ? (
								<Loader2 className="h-6 w-6 animate-spin text-accent" />
							) : (
								<Camera className="h-6 w-6 text-accent" />
							)}
						</label>
						<Input
							id="avatar-upload"
							type="file"
							className="hidden"
							accept="image/*"
							onChange={handleLogoChange}
							disabled={loadingLogo}
						/>
					</div>
				</div>
				<Controller
					control={form.control}
					name="name"
					render={({ field, fieldState }) => (
						<div>
							<Input
								{...field}
								placeholder="Workspace Name"
								className="border-none bg-transparent px-0 py-2 font-semibold shadow-none placeholder:opacity-30 focus-visible:ring-0 md:text-xl dark:bg-transparent"
								autoFocus
								onChange={(e) => {
									field.onChange(e);
									if (!form.formState.dirtyFields.slug) {
										const slug = e.target.value
											.toLowerCase()
											.replace(/[^a-z0-9]+/g, "-")
											.replace(/(^-|-$)+/g, "");
										form.setValue("slug", slug, { shouldValidate: true });
									}
								}}
							/>
							{fieldState.error && <FieldError errors={[fieldState.error]} />}
						</div>
					)}
				/>

				<Controller
					control={form.control}
					name="slug"
					render={({ field, fieldState }) => (
						<div>
							<div className="flex items-center gap-2 rounded-md border bg-muted/50 px-3 py-1">
								<span className="text-muted-foreground text-sm">
									meraki.com/
								</span>
								<Input
									{...field}
									placeholder="slug"
									className="h-7 border-none bg-transparent p-0 shadow-none focus-visible:ring-0"
								/>
							</div>
							{fieldState.error && <FieldError errors={[fieldState.error]} />}
						</div>
					)}
				/>
				<DialogFooter>
					<Button
						type="submit"
						className="mt-4 w-full"
						disabled={form.formState.isSubmitting}
					>
						{form.formState.isSubmitting ? "Creating..." : "Create Workspace"}
					</Button>
				</DialogFooter>
			</form>
		</div>
	);
}
