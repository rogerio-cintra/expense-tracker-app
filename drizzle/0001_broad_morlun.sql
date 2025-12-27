CREATE TABLE `budget_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`monthlyBudgets` text,
	`defaultCategoryLimits` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `budget_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `budget_settings_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `expenses` (
	`id` varchar(64) NOT NULL,
	`userId` int NOT NULL,
	`description` varchar(255) NOT NULL,
	`personalValue` int NOT NULL,
	`companyValue` int NOT NULL,
	`date` timestamp NOT NULL,
	`responsible` varchar(100) NOT NULL,
	`status` enum('pago','pendente') NOT NULL,
	`category` varchar(50) NOT NULL,
	`notes` text,
	`attachments` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deletedAt` timestamp,
	CONSTRAINT `expenses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `recurring_expenses` (
	`id` varchar(64) NOT NULL,
	`userId` int NOT NULL,
	`description` varchar(255) NOT NULL,
	`personalValue` int NOT NULL,
	`companyValue` int NOT NULL,
	`responsible` varchar(100) NOT NULL,
	`category` varchar(50) NOT NULL,
	`frequency` enum('monthly','weekly','yearly') NOT NULL,
	`startDate` timestamp NOT NULL,
	`endDate` timestamp,
	`dayOfMonth` int,
	`dayOfWeek` int,
	`monthOfYear` int,
	`notes` text,
	`isActive` int NOT NULL DEFAULT 1,
	`lastGenerated` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deletedAt` timestamp,
	CONSTRAINT `recurring_expenses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sync_metadata` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`lastSyncAt` timestamp NOT NULL,
	`deviceId` varchar(64) NOT NULL,
	`deviceName` varchar(100),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sync_metadata_id` PRIMARY KEY(`id`)
);
