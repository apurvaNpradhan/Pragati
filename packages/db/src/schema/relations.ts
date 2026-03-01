import { relations } from "drizzle-orm";
import {
	account,
	invitation,
	member,
	organization,
	session,
	user,
} from "./auth";
import { labels, projectLabelMappings } from "./label";
import { projects, projectTemplates, projectViews } from "./project";
import { projectStatuses } from "./project-status";
import { tasks } from "./task";
import { taskStatuses } from "./task-status";

export const userRelations = relations(user, ({ many }) => ({
	sessions: many(session),
	accounts: many(account),
}));

export const sessionRelations = relations(session, ({ one }) => ({
	user: one(user, {
		fields: [session.userId],
		references: [user.id],
	}),
}));

export const accountRelations = relations(account, ({ one }) => ({
	user: one(user, {
		fields: [account.userId],
		references: [user.id],
	}),
}));

export const organizationRelations = relations(organization, ({ many }) => ({
	members: many(member),
	invitations: many(invitation),
	projectStatuses: many(projectStatuses),
	labels: many(labels),
	projects: many(projects),
	projectViews: many(projectViews),
	taskStatuses: many(taskStatuses),
	tasks: many(tasks),
}));
export const memberRelations = relations(member, ({ one }) => ({
	organization: one(organization, {
		fields: [member.organizationId],
		references: [organization.id],
	}),
	user: one(user, {
		fields: [member.userId],
		references: [user.id],
	}),
}));

export const invitationRelations = relations(invitation, ({ one }) => ({
	organization: one(organization, {
		fields: [invitation.organizationId],
		references: [organization.id],
	}),
	inviter: one(user, {
		fields: [invitation.inviterId],
		references: [user.id],
	}),
}));

export const projectStatusesRelations = relations(
	projectStatuses,
	({ one }) => ({
		organization: one(organization, {
			fields: [projectStatuses.organizationId],
			references: [organization.id],
		}),
		createdBy: one(user, {
			fields: [projectStatuses.createdBy],
			references: [user.id],
			relationName: "projectStatusCreatedByUser",
		}),
		deletedBy: one(user, {
			fields: [projectStatuses.deletedBy],
			references: [user.id],
			relationName: "projectStatusDeletedByUser",
		}),
	}),
);

export const projectRelations = relations(projects, ({ one, many }) => ({
	organization: one(organization, {
		fields: [projects.organizationId],
		references: [organization.id],
	}),
	deletedBy: one(user, {
		fields: [projects.deletedBy],
		references: [user.id],
		relationName: "projectDeletedByUser",
	}),
	createdBy: one(user, {
		fields: [projects.createdBy],
		references: [user.id],
		relationName: "projectCreatedByUser",
	}),
	projectStatus: one(projectStatuses, {
		fields: [projects.statusId],
		references: [projectStatuses.id],
	}),
	projectLabelMappings: many(projectLabelMappings),
	projectTemplate: one(projectTemplates, {
		fields: [projects.templateSlug],
		references: [projectTemplates.slug],
	}),
	projectViews: many(projectViews),
	parent: one(projects, {
		fields: [projects.parentId],
		references: [projects.id],
		relationName: "projectParent",
	}),
	children: many(projects, {
		relationName: "projectParent",
	}),
	tasks: many(tasks),
	taskStatuses: many(taskStatuses),
}));

export const labelRelations = relations(labels, ({ one, many }) => ({
	projectLabelMappings: many(projectLabelMappings),
	organization: one(organization, {
		fields: [labels.organizationId],
		references: [organization.id],
	}),
	createdBy: one(user, {
		fields: [labels.createdBy],
		references: [user.id],
		relationName: "labelCreatedByUser",
	}),
	deletedBy: one(user, {
		fields: [labels.deletedBy],
		references: [user.id],
		relationName: "labelDeletedByUser",
	}),
}));

export const projectLabelMappingsRelations = relations(
	projectLabelMappings,
	({ one }) => ({
		project: one(projects, {
			fields: [projectLabelMappings.projectId],
			references: [projects.id],
		}),
		label: one(labels, {
			fields: [projectLabelMappings.labelId],
			references: [labels.id],
		}),
	}),
);

export const projectTemplateRelations = relations(
	projectTemplates,
	({ many }) => ({
		projects: many(projects),
	}),
);

export const projectViewRelations = relations(projectViews, ({ one }) => ({
	project: one(projects, {
		fields: [projectViews.projectId],
		references: [projects.id],
	}),
	user: one(user, {
		fields: [projectViews.userId],
		references: [user.id],
	}),
	organization: one(organization, {
		fields: [projectViews.organizationId],
		references: [organization.id],
	}),
}));

export const taskStatusRelations = relations(taskStatuses, ({ one, many }) => ({
	project: one(projects, {
		fields: [taskStatuses.projectId],
		references: [projects.id],
	}),
	createdBy: one(user, {
		fields: [taskStatuses.createdBy],
		references: [user.id],
		relationName: "taskStatusCreatedByUser",
	}),
	deletedBy: one(user, {
		fields: [taskStatuses.deletedBy],
		references: [user.id],
		relationName: "taskStatusDeletedByUser",
	}),
	tasks: many(tasks),
}));

export const taskRelations = relations(tasks, ({ one, many }) => ({
	project: one(projects, {
		fields: [tasks.projectId],
		references: [projects.id],
	}),
	status: one(taskStatuses, {
		fields: [tasks.statusId],
		references: [taskStatuses.id],
	}),
	assignee: one(user, {
		fields: [tasks.assigneeId],
		references: [user.id],
		relationName: "taskAssignee",
	}),
	createdBy: one(user, {
		fields: [tasks.createdBy],
		references: [user.id],
		relationName: "taskCreatedByUser",
	}),
	organization: one(organization, {
		fields: [tasks.organizationId],
		references: [organization.id],
	}),
	parent: one(tasks, {
		fields: [tasks.parentId],
		references: [tasks.id],
		relationName: "taskParent",
	}),
	children: many(tasks, {
		relationName: "taskParent",
	}),
}));
