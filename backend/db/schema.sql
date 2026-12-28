-- SYSTEM DESIGN: normalized tables, FK constraints, and indexes
-- for the queries we run most often.
CREATE DATABASE TimesheetDB;
GO
USE TimesheetDB;
GO

CREATE TABLE Users (
  UserId       INT IDENTITY PRIMARY KEY,
  Username     NVARCHAR(50)  NOT NULL UNIQUE,
  PasswordHash NVARCHAR(100) NOT NULL,            -- bcrypt hash, never plain text
  FullName     NVARCHAR(100) NOT NULL,
  Role         NVARCHAR(10)  NOT NULL CHECK (Role IN ('Employee','Manager')),
  CreatedAt    DATETIME2 DEFAULT SYSUTCDATETIME()
);

CREATE TABLE Projects (
  ProjectId    INT IDENTITY PRIMARY KEY,
  ProjectCode  NVARCHAR(20)  NOT NULL UNIQUE,     -- UNIQUE also creates an index
  ProjectName  NVARCHAR(100) NOT NULL,
  ClientName   NVARCHAR(100) NOT NULL,
  IsBillable   BIT NOT NULL DEFAULT 1,
  Status       NVARCHAR(10) NOT NULL DEFAULT 'Active' CHECK (Status IN ('Active','Inactive'))
);

CREATE TABLE ProjectAssignments (
  AssignmentId INT IDENTITY PRIMARY KEY,
  EmployeeId   INT NOT NULL REFERENCES Users(UserId),
  ProjectId    INT NOT NULL REFERENCES Projects(ProjectId),
  StartDate    DATE NOT NULL,
  EndDate      DATE NOT NULL,
  CONSTRAINT CK_Assign_Dates CHECK (EndDate >= StartDate)
);

-- One header per employee per week, so the approval state lives in one place.
CREATE TABLE Timesheets (
  TimesheetId  INT IDENTITY PRIMARY KEY,
  EmployeeId   INT NOT NULL REFERENCES Users(UserId),
  WeekStart    DATE NOT NULL,
  Status       NVARCHAR(10) NOT NULL DEFAULT 'Draft'
               CHECK (Status IN ('Draft','Submitted','Approved','Rejected')),
  ManagerComment NVARCHAR(500) NULL,              -- mandatory when Rejected (enforced in the service)
  SubmittedAt  DATETIME2 NULL,
  ReviewedAt   DATETIME2 NULL,
  CONSTRAINT UQ_Timesheet_Week UNIQUE (EmployeeId, WeekStart)
);

CREATE TABLE TimesheetEntries (
  EntryId      INT IDENTITY PRIMARY KEY,
  TimesheetId  INT NOT NULL REFERENCES Timesheets(TimesheetId) ON DELETE CASCADE,
  EmployeeId   INT NOT NULL REFERENCES Users(UserId),  -- kept here to index per-day totals
  ProjectId    INT NOT NULL REFERENCES Projects(ProjectId),
  WorkDate     DATE NOT NULL,
  Hours        DECIMAL(4,2) NOT NULL CHECK (Hours > 0 AND Hours <= 24),
  Description  NVARCHAR(300) NULL,
  -- Rule: no duplicate Employee + Project + Date. The database enforces it, not only the code.
  CONSTRAINT UQ_Entry UNIQUE (EmployeeId, ProjectId, WorkDate)
);

-- Index for the 24h/day check and the weekly grid queries
CREATE INDEX IX_Entries_Employee_Date ON TimesheetEntries (EmployeeId, WorkDate) INCLUDE (Hours);
CREATE INDEX IX_Assign_Employee ON ProjectAssignments (EmployeeId, StartDate, EndDate);
CREATE INDEX IX_Timesheets_Status ON Timesheets (Status);   -- manager's pending queue