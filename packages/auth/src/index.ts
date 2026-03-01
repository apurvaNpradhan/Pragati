import { expo } from "@better-auth/expo";
import { db } from "@pragati/db";
import * as authRepo from "@pragati/db/repository/auth.repo";
import { projectStatusRepo } from "@pragati/db/repository/project-status.repo";
import * as schema from "@pragati/db/schema/auth";
import ChangeEmail from "@pragati/email/changeEmail";
import DeleteAccountEmail from "@pragati/email/deleteAccount";
import ResetPassword from "@pragati/email/resetPassword";
import VerifyEmail from "@pragati/email/verifyEmail";
import { env } from "@pragati/env/server";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { customSession, organization } from "better-auth/plugins";
import { Resend } from "resend";
import { admin, member, owner } from "./permissions";

const resend = new Resend(env.RESEND_API_KEY);
export const auth = betterAuth({
	database: drizzleAdapter(db, {
		provider: "pg",

		schema: schema,
	}),
	trustedOrigins: [
		env.CORS_ORIGIN,
		"pragati://",
		...(env.NODE_ENV === "development"
			? [
					"exp://",
					"exp://**",
					"exp://192.168.*.*:*/**",
					"http://localhost:8081",
				]
			: []),
	],
	emailAndPassword: {
		enabled: true,
		requireEmailVerification: false,
		sendResetPassword: async (data) => {
			const { user, url } = data;
			await resend.emails.send({
				from: `${env.RESEND_EMAIL_SENDER_NAME} <${env.RESEND_EMAIL_SENDER_ADDRESS}>`,
				to: user.email,
				subject: "Reset your password",
				react: ResetPassword({
					username: user.name,
					resetUrl: url,
					userEmail: user.email,
				}),
			});
		},
	},
	emailVerification: {
		sendOnSignUp: true,
		sendVerificationEmail: async ({ user, url }) => {
			await resend.emails.send({
				from: `${env.RESEND_EMAIL_SENDER_NAME} <${env.RESEND_EMAIL_SENDER_ADDRESS}>`,
				to: user.email,
				subject: "Verify your email",
				react: VerifyEmail({ username: user.name, verifyUrl: url }),
			});
		},
	},
	user: {
		additionalFields: {
			onboardingCompleted: {
				type: "date",
				required: false,
				defaultValue: null,
				input: true,
			},
		},
		deleteUser: {
			enabled: true,
			sendDeleteAccountVerification: async ({ user, url }) => {
				await resend.emails.send({
					from: `${env.RESEND_EMAIL_SENDER_NAME} <${env.RESEND_EMAIL_SENDER_ADDRESS}>`,
					to: user.email,
					subject: "Delete your account",
					react: DeleteAccountEmail({ username: user.name, deleteUrl: url }),
				});
			},
		},
		changeEmail: {
			enabled: true,
			updateEmailWithoutVerification: false,
			async sendChangeEmailConfirmation({ user, newEmail, url }) {
				await resend.emails.send({
					from: `${env.RESEND_EMAIL_SENDER_NAME} <${env.RESEND_EMAIL_SENDER_ADDRESS}>`,
					to: user.email,
					subject: "Approve email change",
					react: ChangeEmail({
						username: user.name,
						newEmail,
						changeEmailUrl: url,
					}),
				});
			},
		},
	},
	databaseHooks: {
		session: {
			create: {
				before: async (session) => {
					const member = await authRepo.getMember(session.userId);
					return {
						data: {
							...session,
							...(member?.organization && {
								activeOrganizationId: member?.organization.id,
							}),
						},
					};
				},
			},
		},
	},
	advanced: {
		/* 		database: {
			generateId: false,
		}, */
		defaultCookieAttributes: {
			sameSite: "none",
			secure: true,
			httpOnly: true,
		},
	},
	socialProviders: {
		google: {
			prompt: "select_account consent",
			accessType: "offline",
			clientId: env.GOOGLE_CLIENT_ID,
			scope: ["email", "profile"],
			clientSecret: env.GOOGLE_CLIENT_SECRET,
		},
		github: {
			clientId: env.GITHUB_CLIENT_ID,
			clientSecret: env.GITHUB_CLIENT_SECRET,
		},
	},
	baseURL: env.BETTER_AUTH_URL,
	plugins: [
		organization({
			roles: {
				owner,
				admin,
				member,
			},
			organizationHooks: {
				afterCreateOrganization: async ({ organization, user }) => {
					await Promise.all([
						await projectStatusRepo.createDefault(db, {
							organizationId: organization.id,
							createdBy: user.id,
						}),
					]);
				},
			},
		}),
		expo(),
		customSession(async ({ user, session }) => {
			const activeOrganizationId = (session as any).activeOrganizationId;
			let memberData = null;
			if (activeOrganizationId) {
				memberData = await authRepo.getMemberByOrganizationId(
					user.id,
					activeOrganizationId,
				);
			}

			if (!memberData) {
				memberData = await authRepo.getMember(user.id);
			}

			const activeOrganization = memberData?.organization
				? {
						id: memberData.organization.id,
						slug: memberData.organization.slug,
					}
				: null;

			return {
				user: {
					...user,
					onboardingCompleted: (user as any).onboardingCompleted,
				},
				session: {
					...session,
					activeOrganization,
				},
			};
		}),
	],
});
