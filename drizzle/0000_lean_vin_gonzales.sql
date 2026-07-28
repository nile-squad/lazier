CREATE TABLE `agent_states` (
	`id` text PRIMARY KEY NOT NULL,
	`agent_name` text NOT NULL,
	`chat_id` text NOT NULL,
	`checkpoint_data` text DEFAULT '{}' NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`chat_id`) REFERENCES `chats`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `chats` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`agent` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`workspace_id` text NOT NULL,
	`is_pinned` integer DEFAULT false NOT NULL,
	`is_archived` integer DEFAULT false NOT NULL,
	`message_count` integer DEFAULT 0 NOT NULL,
	`last_message_at` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `workspaces` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`path` text NOT NULL,
	`last_opened` text NOT NULL,
	`created_at` text NOT NULL
);
