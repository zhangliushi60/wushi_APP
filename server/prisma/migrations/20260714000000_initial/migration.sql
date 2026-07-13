-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NOT NULL,
    `nickname` VARCHAR(191) NULL DEFAULT '备考同学',
    `avatar` VARCHAR(191) NULL,
    `memberType` ENUM('FREE', 'TRIAL', 'PAID') NOT NULL DEFAULT 'FREE',
    `memberExpireAt` DATETIME(3) NULL,
    `trialStartedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_phone_key`(`phone`),
    INDEX `User_phone_idx`(`phone`),
    INDEX `User_memberType_idx`(`memberType`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Question` (
    `id` VARCHAR(191) NOT NULL,
    `subject` ENUM('COMPREHENSIVE', 'CASE_ANALYSIS', 'ESSAY') NOT NULL DEFAULT 'COMPREHENSIVE',
    `knowledgeArea` VARCHAR(191) NOT NULL,
    `difficulty` INTEGER NOT NULL DEFAULT 3,
    `type` ENUM('SINGLE_CHOICE', 'CASE_ANALYSIS', 'ESSAY') NOT NULL DEFAULT 'SINGLE_CHOICE',
    `year` INTEGER NOT NULL,
    `chapterOrder` INTEGER NULL,
    `content` JSON NOT NULL,
    `answer` VARCHAR(191) NOT NULL,
    `tags` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Question_knowledgeArea_idx`(`knowledgeArea`),
    INDEX `Question_year_idx`(`year`),
    INDEX `Question_difficulty_idx`(`difficulty`),
    INDEX `Question_subject_idx`(`subject`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `UserAnswer` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `questionId` VARCHAR(191) NOT NULL,
    `userAnswer` VARCHAR(191) NOT NULL,
    `isCorrect` BOOLEAN NOT NULL,
    `durationSec` INTEGER NOT NULL,
    `source` ENUM('PRACTICE', 'ERROR_REVIEW') NOT NULL DEFAULT 'PRACTICE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `UserAnswer_userId_idx`(`userId`),
    INDEX `UserAnswer_questionId_idx`(`questionId`),
    INDEX `UserAnswer_userId_questionId_idx`(`userId`, `questionId`),
    INDEX `UserAnswer_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ErrorBook` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `questionId` VARCHAR(191) NOT NULL,
    `knowledgeArea` VARCHAR(191) NOT NULL,
    `wrongCount` INTEGER NOT NULL DEFAULT 1,
    `correctCount` INTEGER NOT NULL DEFAULT 0,
    `status` ENUM('ACTIVE', 'MASTERED') NOT NULL DEFAULT 'ACTIVE',
    `lastReviewedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `ErrorBook_userId_idx`(`userId`),
    INDEX `ErrorBook_userId_status_idx`(`userId`, `status`),
    INDEX `ErrorBook_knowledgeArea_idx`(`knowledgeArea`),
    UNIQUE INDEX `ErrorBook_userId_questionId_key`(`userId`, `questionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AiExplanation` (
    `id` VARCHAR(191) NOT NULL,
    `questionId` VARCHAR(191) NOT NULL,
    `content` VARCHAR(191) NOT NULL,
    `model` VARCHAR(191) NOT NULL,
    `confidence` DOUBLE NULL,
    `cacheHitCount` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `AiExplanation_questionId_key`(`questionId`),
    INDEX `AiExplanation_model_idx`(`model`),
    INDEX `AiExplanation_cacheHitCount_idx`(`cacheHitCount`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Order` (
    `id` VARCHAR(191) NOT NULL,
    `orderNo` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `plan` ENUM('MONTHLY') NOT NULL DEFAULT 'MONTHLY',
    `amount` DECIMAL(10, 2) NOT NULL,
    `payMethod` ENUM('WECHAT', 'ALIPAY') NULL,
    `payTransactionId` VARCHAR(191) NULL,
    `status` ENUM('PENDING', 'PAID', 'FAIL', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
    `paidAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Order_orderNo_key`(`orderNo`),
    INDEX `Order_userId_idx`(`userId`),
    INDEX `Order_orderNo_idx`(`orderNo`),
    INDEX `Order_status_idx`(`status`),
    INDEX `Order_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `UserPreference` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `examType` VARCHAR(191) NOT NULL,
    `targetDate` DATETIME(3) NULL,
    `availableMinutesPerDay` INTEGER NOT NULL DEFAULT 60,
    `weakAreas` VARCHAR(191) NOT NULL,
    `learningGoal` VARCHAR(191) NOT NULL DEFAULT 'PASS',
    `onboardingCompleted` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `UserPreference_userId_key`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StudyPlan` (
    `id` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `date` DATETIME(3) NOT NULL,
    `status` ENUM('ACTIVE', 'COMPLETED', 'PARTIAL') NOT NULL DEFAULT 'ACTIVE',
    `aiGenerated` JSON NULL,
    `overview` VARCHAR(191) NULL,
    `focusTip` VARCHAR(191) NULL,
    `totalEstimatedMinutes` INTEGER NOT NULL DEFAULT 0,
    `completedTaskCount` INTEGER NOT NULL DEFAULT 0,
    `totalTaskCount` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `StudyPlan_userId_idx`(`userId`),
    INDEX `StudyPlan_date_idx`(`date`),
    UNIQUE INDEX `StudyPlan_userId_date_key`(`userId`, `date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StudyTask` (
    `id` VARCHAR(191) NOT NULL,
    `planId` VARCHAR(191) NOT NULL,
    `type` ENUM('STUDY', 'PRACTICE', 'REVIEW') NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `description` VARCHAR(191) NULL,
    `knowledgeArea` VARCHAR(191) NULL,
    `estimatedMinutes` INTEGER NOT NULL DEFAULT 15,
    `questionCount` INTEGER NOT NULL DEFAULT 0,
    `completed` BOOLEAN NOT NULL DEFAULT false,
    `completedAt` DATETIME(3) NULL,
    `actualMinutes` INTEGER NULL,
    `feedback` ENUM('TOO_EASY', 'TOO_HARD', 'JUST_RIGHT') NULL,
    `order` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `StudyTask_planId_idx`(`planId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `UserAnswer` ADD CONSTRAINT `UserAnswer_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserAnswer` ADD CONSTRAINT `UserAnswer_questionId_fkey` FOREIGN KEY (`questionId`) REFERENCES `Question`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ErrorBook` ADD CONSTRAINT `ErrorBook_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ErrorBook` ADD CONSTRAINT `ErrorBook_questionId_fkey` FOREIGN KEY (`questionId`) REFERENCES `Question`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AiExplanation` ADD CONSTRAINT `AiExplanation_questionId_fkey` FOREIGN KEY (`questionId`) REFERENCES `Question`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Order` ADD CONSTRAINT `Order_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UserPreference` ADD CONSTRAINT `UserPreference_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StudyPlan` ADD CONSTRAINT `StudyPlan_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StudyTask` ADD CONSTRAINT `StudyTask_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `StudyPlan`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

