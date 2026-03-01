import { TEMPLATE_DEFAULT_VIEWS } from "@pragati/shared/constants/templates";
import { db } from "./index";
import { projectTemplates } from "./schema/project";

async function main() {
	console.log("Seeding project templates...");

	const data = [
		{
			slug: "software",
			name: "Software Development",
			defaultView: TEMPLATE_DEFAULT_VIEWS.software,
			icon: "Rocket",
		},
		{
			slug: "general",
			name: "General",
			defaultView: TEMPLATE_DEFAULT_VIEWS.general,
			icon: "LayoutList",
		},
	];

	for (const template of data) {
		await db
			.insert(projectTemplates)
			.values(template)
			.onConflictDoUpdate({
				target: projectTemplates.slug,
				set: {
					name: template.name,
					defaultView: template.defaultView,
					icon: template.icon,
				},
			});
		console.log(`✓ Template seeded: ${template.slug}`);
	}

	console.log("Project templates seeding completed!");
}

main().catch((e) => {
	console.error("Seeding failed:");
	console.error(e);
	process.exit(1);
});
