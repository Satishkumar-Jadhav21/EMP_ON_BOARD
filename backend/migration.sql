CREATE TABLE IF NOT EXISTS `__EFMigrationsHistory` (
    `MigrationId` varchar(150) CHARACTER SET utf8mb4 NOT NULL,
    `ProductVersion` varchar(32) CHARACTER SET utf8mb4 NOT NULL,
    CONSTRAINT `PK___EFMigrationsHistory` PRIMARY KEY (`MigrationId`)
) CHARACTER SET=utf8mb4;

START TRANSACTION;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20250418161206_AddPhoneAndAddressToEmployee') THEN

    ALTER DATABASE CHARACTER SET utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20250418161206_AddPhoneAndAddressToEmployee') THEN

    CREATE TABLE `RegistrationRequests` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `Username` varchar(50) CHARACTER SET utf8mb4 NOT NULL,
        `Email` varchar(100) CHARACTER SET utf8mb4 NOT NULL,
        `FirstName` varchar(50) CHARACTER SET utf8mb4 NOT NULL,
        `LastName` varchar(50) CHARACTER SET utf8mb4 NOT NULL,
        `Position` varchar(100) CHARACTER SET utf8mb4 NULL,
        `Department` varchar(50) CHARACTER SET utf8mb4 NULL,
        `RequestDate` datetime(6) NOT NULL,
        `Status` longtext CHARACTER SET utf8mb4 NOT NULL,
        `RejectionReason` longtext CHARACTER SET utf8mb4 NULL,
        `ApprovedDate` datetime(6) NULL,
        `RejectedDate` datetime(6) NULL,
        `TempPassword` longtext CHARACTER SET utf8mb4 NOT NULL,
        `ProcessedById` int NULL,
        `CreatedUserId` int NULL,
        CONSTRAINT `PK_RegistrationRequests` PRIMARY KEY (`Id`)
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20250418161206_AddPhoneAndAddressToEmployee') THEN

    CREATE TABLE `Users` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `Username` varchar(50) CHARACTER SET utf8mb4 NOT NULL,
        `Email` varchar(100) CHARACTER SET utf8mb4 NOT NULL,
        `PasswordHash` longblob NOT NULL,
        `PasswordSalt` longblob NOT NULL,
        `Role` longtext CHARACTER SET utf8mb4 NOT NULL,
        `CreatedAt` datetime(6) NOT NULL,
        `LastLogin` datetime(6) NULL,
        CONSTRAINT `PK_Users` PRIMARY KEY (`Id`)
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20250418161206_AddPhoneAndAddressToEmployee') THEN

    CREATE TABLE `Employees` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `FirstName` varchar(50) CHARACTER SET utf8mb4 NOT NULL,
        `LastName` varchar(50) CHARACTER SET utf8mb4 NOT NULL,
        `Position` varchar(100) CHARACTER SET utf8mb4 NULL,
        `Department` varchar(50) CHARACTER SET utf8mb4 NULL,
        `JoinDate` datetime(6) NOT NULL,
        `HasCompletedOnboarding` tinyint(1) NOT NULL,
        `OnboardingProgress` double NOT NULL,
        `Phone` varchar(20) CHARACTER SET utf8mb4 NULL,
        `Address` varchar(200) CHARACTER SET utf8mb4 NULL,
        `UserId` int NOT NULL,
        CONSTRAINT `PK_Employees` PRIMARY KEY (`Id`),
        CONSTRAINT `FK_Employees_Users_UserId` FOREIGN KEY (`UserId`) REFERENCES `Users` (`Id`) ON DELETE CASCADE
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20250418161206_AddPhoneAndAddressToEmployee') THEN

    CREATE TABLE `Documents` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `Name` varchar(100) CHARACTER SET utf8mb4 NOT NULL,
        `FilePath` varchar(255) CHARACTER SET utf8mb4 NOT NULL,
        `FileType` varchar(50) CHARACTER SET utf8mb4 NOT NULL,
        `FileSize` bigint NOT NULL,
        `FileData` longblob NULL,
        `DocumentType` longtext CHARACTER SET utf8mb4 NOT NULL,
        `Status` longtext CHARACTER SET utf8mb4 NOT NULL,
        `RejectionReason` longtext CHARACTER SET utf8mb4 NULL,
        `UploadedAt` datetime(6) NOT NULL,
        `VerifiedAt` datetime(6) NULL,
        `EmployeeId` int NOT NULL,
        `VerifiedById` int NULL,
        CONSTRAINT `PK_Documents` PRIMARY KEY (`Id`),
        CONSTRAINT `FK_Documents_Employees_EmployeeId` FOREIGN KEY (`EmployeeId`) REFERENCES `Employees` (`Id`) ON DELETE RESTRICT,
        CONSTRAINT `FK_Documents_Users_VerifiedById` FOREIGN KEY (`VerifiedById`) REFERENCES `Users` (`Id`)
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20250418161206_AddPhoneAndAddressToEmployee') THEN

    CREATE TABLE `ProgressTrackers` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `EmployeeId` int NOT NULL,
        `TotalTasks` int NOT NULL,
        `CompletedTasks` int NOT NULL,
        `PendingTasks` int NOT NULL,
        `OverdueTasks` int NOT NULL,
        `ProgressPercentage` int NOT NULL,
        `LastUpdated` datetime(6) NOT NULL,
        `OnboardingStartDate` datetime(6) NOT NULL,
        `OnboardingCompletedDate` datetime(6) NULL,
        `Status` longtext CHARACTER SET utf8mb4 NOT NULL,
        CONSTRAINT `PK_ProgressTrackers` PRIMARY KEY (`Id`),
        CONSTRAINT `FK_ProgressTrackers_Employees_EmployeeId` FOREIGN KEY (`EmployeeId`) REFERENCES `Employees` (`Id`) ON DELETE CASCADE
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20250418161206_AddPhoneAndAddressToEmployee') THEN

    CREATE TABLE `Tasks` (
        `Id` int NOT NULL AUTO_INCREMENT,
        `Title` varchar(100) CHARACTER SET utf8mb4 NOT NULL,
        `Description` varchar(500) CHARACTER SET utf8mb4 NULL,
        `Category` longtext CHARACTER SET utf8mb4 NOT NULL,
        `Priority` int NOT NULL,
        `DueDate` datetime(6) NOT NULL,
        `CreatedAt` datetime(6) NOT NULL,
        `Status` longtext CHARACTER SET utf8mb4 NOT NULL,
        `CompletedAt` datetime(6) NULL,
        `EmployeeId` int NOT NULL,
        `CreatedById` int NOT NULL,
        CONSTRAINT `PK_Tasks` PRIMARY KEY (`Id`),
        CONSTRAINT `FK_Tasks_Employees_EmployeeId` FOREIGN KEY (`EmployeeId`) REFERENCES `Employees` (`Id`) ON DELETE RESTRICT,
        CONSTRAINT `FK_Tasks_Users_CreatedById` FOREIGN KEY (`CreatedById`) REFERENCES `Users` (`Id`) ON DELETE CASCADE
    ) CHARACTER SET=utf8mb4;

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20250418161206_AddPhoneAndAddressToEmployee') THEN

    INSERT INTO `Users` (`Id`, `CreatedAt`, `Email`, `LastLogin`, `PasswordHash`, `PasswordSalt`, `Role`, `Username`)
    VALUES (1, TIMESTAMP '2023-01-01 00:00:00', 'admin@company.com', NULL, 0x00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000, 0x0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000, 'HR', 'admin');

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20250418161206_AddPhoneAndAddressToEmployee') THEN

    CREATE INDEX `IX_Documents_EmployeeId` ON `Documents` (`EmployeeId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20250418161206_AddPhoneAndAddressToEmployee') THEN

    CREATE INDEX `IX_Documents_VerifiedById` ON `Documents` (`VerifiedById`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20250418161206_AddPhoneAndAddressToEmployee') THEN

    CREATE UNIQUE INDEX `IX_Employees_UserId` ON `Employees` (`UserId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20250418161206_AddPhoneAndAddressToEmployee') THEN

    CREATE UNIQUE INDEX `IX_ProgressTrackers_EmployeeId` ON `ProgressTrackers` (`EmployeeId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20250418161206_AddPhoneAndAddressToEmployee') THEN

    CREATE INDEX `IX_Tasks_CreatedById` ON `Tasks` (`CreatedById`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20250418161206_AddPhoneAndAddressToEmployee') THEN

    CREATE INDEX `IX_Tasks_EmployeeId` ON `Tasks` (`EmployeeId`);

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

DROP PROCEDURE IF EXISTS MigrationsScript;
DELIMITER //
CREATE PROCEDURE MigrationsScript()
BEGIN
    IF NOT EXISTS(SELECT 1 FROM `__EFMigrationsHistory` WHERE `MigrationId` = '20250418161206_AddPhoneAndAddressToEmployee') THEN

    INSERT INTO `__EFMigrationsHistory` (`MigrationId`, `ProductVersion`)
    VALUES ('20250418161206_AddPhoneAndAddressToEmployee', '8.0.4');

    END IF;
END //
DELIMITER ;
CALL MigrationsScript();
DROP PROCEDURE MigrationsScript;

COMMIT;

