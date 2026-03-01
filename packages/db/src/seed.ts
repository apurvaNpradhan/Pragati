import fs from "node:fs";
import path from "node:path";
import { parse } from "csv-parse/sync";
import { db } from ".";
import { bodyparts, equipments, muscles } from "./data/data";
import { bodyPart } from "./schema/body-part";
import { equipment } from "./schema/equipment";
import {
	exercise,
	exerciseToBodyPart,
	exerciseToEquipment,
	exerciseToMuscle,
} from "./schema/exercise";
import { muscle } from "./schema/muscle";

interface CSVRow {
	name: string;
	instructions: string;
	image_url: string;
	video_url: string;
	equipment_id: string;
	body_part_id: string;
	target_muscle_id: string;
	synergist_muscle_id: string;
	exercise_type: string;
}

function parseIdArray(value: string | null): number[] {
	if (!value || value === "null") return [];

	try {
		const parsed = JSON.parse(value);
		return parsed.map((id: string) => Number(id));
	} catch {
		console.error("Failed to parse ID array:", value);
		return [];
	}
}

function stripVideoUrl(url: string) {
	return url.replace(
		"https://pub-21f0aaa51ae349179ce3cfccba9b3056.r2.dev/mp4",
		"static/exercises/mp4",
	);
}
function stripImageUrl(url: string) {
	return url.replace(
		"https://pub-21f0aaa51ae349179ce3cfccba9b3056.r2.dev//png",
		"static/exercises/png",
	);
}
async function seedEquipments() {
	for (const eq of equipments) {
		await db
			.insert(equipment)
			.values({
				name: eq.name,
				id: eq.id,
				userId: null,
			})
			.onConflictDoNothing();
	}
}

async function seedBodyParts() {
	for (const bp of bodyparts) {
		await db
			.insert(bodyPart)
			.values({
				name: bp.name,
				id: bp.id,
			})
			.onConflictDoNothing();
	}
}
async function seedMuscles() {
	for (const m of muscles) {
		await db
			.insert(muscle)
			.values({
				name: m.name,
				id: m.id,
			})
			.onConflictDoNothing();
	}
}
async function seedExercises() {
	try {
		console.log("Starting exercise seeding...");
		const csvPath = path.join("./src/data/exercises.csv");
		const csvContent = fs.readFileSync(csvPath, "utf-8");

		const records = parse(csvContent, {
			columns: true,
			bom: true,
			skip_empty_lines: true,
		}) as CSVRow[];

		console.log(`Found ${records.length} exercises to insert`);

		const validEquipmentIds = new Set(equipments.map((e) => e.id));
		const validBodyPartIds = new Set(bodyparts.map((b) => b.id));
		const validMuscleIds = new Set(muscles.map((m) => m.id));

		let successCount = 0;
		let errorCount = 0;

		for (const row of records) {
			try {
				if (!row.name || !row.name.trim()) {
					console.error("Skipping row with missing name:", row);
					continue;
				}

				const equipmentIds = parseIdArray(row.equipment_id).filter((id) =>
					validEquipmentIds.has(id),
				);
				const bodyPartIds = parseIdArray(row.body_part_id).filter((id) =>
					validBodyPartIds.has(id),
				);
				const primaryMuscleIds = parseIdArray(row.target_muscle_id).filter(
					(id) => validMuscleIds.has(id),
				);
				const secondaryMuscleIds = parseIdArray(row.synergist_muscle_id).filter(
					(id) => validMuscleIds.has(id),
				);

				const exerciseData = {
					name: row.name?.trim(),
					instructions: row.instructions,
					exerciseType: row.exercise_type,
					videoKey: stripVideoUrl(row.video_url),
					imageKey: stripImageUrl(row.image_url),
					createdAt: new Date(),
					userId: null,
				};

				const [inserted] = await db
					.insert(exercise)
					.values(exerciseData)
					.onConflictDoNothing()
					.returning({ id: exercise.id });

				if (inserted) {
					const exerciseId = inserted.id;

					// Insert Equipment Junctions
					for (const eqId of equipmentIds) {
						await db
							.insert(exerciseToEquipment)
							.values({
								exerciseId,
								equipmentId: eqId,
							})
							.onConflictDoNothing();
					}

					// Insert Body Part Junctions
					for (const bpId of bodyPartIds) {
						await db
							.insert(exerciseToBodyPart)
							.values({
								exerciseId,
								bodyPartId: bpId,
							})
							.onConflictDoNothing();
					}

					// Insert Primary Muscles
					for (const mId of primaryMuscleIds) {
						await db
							.insert(exerciseToMuscle)
							.values({
								exerciseId,
								muscleId: mId,
								isPrimary: 1,
							})
							.onConflictDoNothing();
					}

					// Insert Secondary Muscles
					for (const mId of secondaryMuscleIds) {
						await db
							.insert(exerciseToMuscle)
							.values({
								exerciseId,
								muscleId: mId,
								isPrimary: 0,
							})
							.onConflictDoNothing();
					}
				}

				console.log(`✓ Inserted/Skipped: ${exerciseData.name}`);
				successCount++;
			} catch (error) {
				console.error(`✗ Failed to insert ${row.name}:`);
				console.error(error);
				errorCount++;
			}
		}

		console.log("\n=== Seeding Summary ===");
		console.log(`✓ Processed: ${successCount}`);
		console.log(`✗ Failed: ${errorCount}`);
		console.log(`Total: ${records.length}`);

		console.log("Exercise seeding completed!");
	} catch (error) {
		console.error("Fatal error seeding exercises:", error);
		throw error;
	}
}

async function main() {
	try {
		await seedEquipments();
		await seedBodyParts();
		await seedMuscles();
		await seedExercises();
		console.log("\nSeeding finished successfully");
		process.exit(0);
	} catch (error) {
		console.error("\nSeeding failed:", error);
		process.exit(1);
	}
}

main();
