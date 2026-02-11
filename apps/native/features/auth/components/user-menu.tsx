import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";

interface UserMenuProps {
	user: {
		name?: string | null;
		email: string;
		image?: string | null;
	} | null;
}

export function UserMenu({ user }: UserMenuProps) {
	const initials = user?.name
		? user.name
				.split(" ")
				.map((n: string) => n[0])
				.join("")
				.toUpperCase()
		: user?.email[0].toUpperCase() || "U";

	return (
		<View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
			<Avatar size={64}>
				{user?.image ? (
					<AvatarImage source={{ uri: user.image }} />
				) : (
					<AvatarFallback
						style={{ backgroundColor: "rgba(113, 113, 122, 0.1)" }}
						textStyle={{ fontSize: 24, fontWeight: "bold" }}
					>
						{initials}
					</AvatarFallback>
				)}
			</Avatar>
			<View style={{ flex: 1, gap: 2 }}>
				<Text variant="title">{user?.name || "User"}</Text>
			</View>
		</View>
	);
}
