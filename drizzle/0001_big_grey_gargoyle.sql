CREATE TABLE `journalReviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`journalId` int NOT NULL,
	`adminId` int NOT NULL,
	`decision` enum('approved','held','rejected') NOT NULL,
	`internalNotes` text,
	`forwardedToParent` boolean NOT NULL DEFAULT false,
	`forwardedAt` timestamp,
	`reviewedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `journalReviews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `journals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`studentId` int NOT NULL,
	`weekNumber` int NOT NULL,
	`content` json NOT NULL,
	`status` enum('pending','approved','forwarded_to_parent','held','rejected') NOT NULL DEFAULT 'pending',
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `journals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `parentEmail` varchar(320);