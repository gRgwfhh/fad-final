-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Feb 23, 2026 at 10:06 AM
-- Server version: 10.4.28-MariaDB
-- PHP Version: 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `fad`
--

-- --------------------------------------------------------

--
-- Table structure for table `accounting_documents`
--

CREATE TABLE `accounting_documents` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `document_type` varchar(255) NOT NULL,
  `coaf_date` date DEFAULT NULL,
  `coaf_procurement_description` text DEFAULT NULL,
  `coaf_total_amount` varchar(255) DEFAULT NULL,
  `coaf_issued_date` varchar(255) DEFAULT NULL,
  `coaf_signatory_name` varchar(255) DEFAULT NULL,
  `coaf_signatory_position` varchar(255) DEFAULT NULL,
  `cnpca_employee_name` varchar(255) DEFAULT NULL,
  `cnpca_employee_position` varchar(255) DEFAULT NULL,
  `cnpca_issued_date` varchar(255) DEFAULT NULL,
  `cnpca_signatory_name` varchar(255) DEFAULT NULL,
  `cnpca_signatory_position` varchar(255) DEFAULT NULL,
  `cnpca_issued_place` varchar(255) DEFAULT NULL,
  `status` varchar(255) NOT NULL DEFAULT 'submitted',
  `approved_by_id` bigint(20) UNSIGNED DEFAULT NULL,
  `rejected_by_id` bigint(20) UNSIGNED DEFAULT NULL,
  `approval_notes` text DEFAULT NULL,
  `rejection_reason` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `admins`
--

CREATE TABLE `admins` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `firstname` varchar(255) NOT NULL,
  `lastname` varchar(255) NOT NULL,
  `is_online` tinyint(1) NOT NULL DEFAULT 0,
  `last_activity` timestamp NULL DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `admins`
--

INSERT INTO `admins` (`id`, `firstname`, `lastname`, `is_online`, `last_activity`, `email`, `password`, `created_at`, `updated_at`) VALUES
(1, 'Yana', 'dela Rama', 0, '2026-02-23 06:10:28', 'admin@gmail.com', '$2y$12$OkBhgB1bGxtqMiAFBN6YwOW9WbYKd8eNLH9aYaMqUa7ffRmFwgnlm', '2026-02-01 22:02:24', '2026-02-01 22:02:24');

-- --------------------------------------------------------

--
-- Table structure for table `audit_logs`
--

CREATE TABLE `audit_logs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `role` varchar(255) NOT NULL,
  `user_name` varchar(255) NOT NULL,
  `email` varchar(255) DEFAULT NULL,
  `action` varchar(255) NOT NULL,
  `details` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `audit_logs`
--

INSERT INTO `audit_logs` (`id`, `role`, `user_name`, `email`, `action`, `details`, `created_at`, `updated_at`) VALUES
(1, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Edit Profile', NULL, '2026-02-02 06:39:51', '2026-02-02 06:39:51'),
(2, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-02 06:40:04', '2026-02-02 06:40:04'),
(3, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-02 06:40:12', '2026-02-02 06:40:12'),
(4, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-02 06:40:21', '2026-02-02 06:40:21'),
(5, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-02 06:40:40', '2026-02-02 06:40:40'),
(6, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-02 06:52:19', '2026-02-02 06:52:19'),
(7, 'head', 'Maria Santos', 'head@example.com', 'Login', NULL, '2026-02-02 06:53:02', '2026-02-02 06:53:02'),
(8, 'head', 'Juliana Kate dela Rama', 'head@example.com', 'Edit Profile', NULL, '2026-02-02 06:55:27', '2026-02-02 06:55:27'),
(9, 'head', 'Juliana Kate dela Rama', 'head@example.com', 'Logout', NULL, '2026-02-02 07:12:30', '2026-02-02 07:12:30'),
(10, 'employee', 'Juan Dela Cruz', 'employee@example.com', 'Login', NULL, '2026-02-02 07:13:30', '2026-02-02 07:13:30'),
(11, 'employee', 'Juan Dela Cruz', 'employee@example.com', 'Edit Profile', NULL, '2026-02-02 07:13:38', '2026-02-02 07:13:38'),
(12, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Edit Profile', NULL, '2026-02-02 07:13:55', '2026-02-02 07:13:55'),
(13, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-02 07:14:02', '2026-02-02 07:14:02'),
(14, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-02 07:14:18', '2026-02-02 07:14:18'),
(15, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-02 07:34:52', '2026-02-02 07:34:52'),
(16, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-02 07:35:01', '2026-02-02 07:35:01'),
(17, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-02 08:24:04', '2026-02-02 08:24:04'),
(18, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-02 08:24:16', '2026-02-02 08:24:16'),
(19, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-02 08:24:22', '2026-02-02 08:24:22'),
(20, 'head', 'Juliana Kate dela Rama', 'head@example.com', 'Login', NULL, '2026-02-02 08:25:01', '2026-02-02 08:25:01'),
(21, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Edit Profile', NULL, '2026-02-02 08:25:16', '2026-02-02 08:25:16'),
(22, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-02 08:25:25', '2026-02-02 08:25:25'),
(23, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-02 08:25:41', '2026-02-02 08:25:41'),
(24, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-02 08:26:00', '2026-02-02 08:26:00'),
(25, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-02 08:26:07', '2026-02-02 08:26:07'),
(26, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #1 - HR Document Request', '2026-02-02 08:45:54', '2026-02-02 08:45:54'),
(27, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-02 08:46:07', '2026-02-02 08:46:07'),
(28, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-02 08:46:21', '2026-02-02 08:46:21'),
(29, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-02 08:52:20', '2026-02-02 08:52:20'),
(30, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-02 08:52:42', '2026-02-02 08:52:42'),
(31, 'head', 'Zyle Andre Pabelonio', 'zyle@gmail.com', 'Login', NULL, '2026-02-02 08:54:12', '2026-02-02 08:54:12'),
(32, 'head', 'Zyle Andre Pabelonio', 'zyle@gmail.com', 'Login', NULL, '2026-02-02 08:58:52', '2026-02-02 08:58:52'),
(33, 'head', 'Zyle Andre Pabelonio', 'zyle@gmail.com', 'Logout', NULL, '2026-02-02 08:59:04', '2026-02-02 08:59:04'),
(34, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-02 08:59:15', '2026-02-02 08:59:15'),
(35, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Approve Request', 'Approved request #1 from Peter Dave Corpuz', '2026-02-02 08:59:42', '2026-02-02 08:59:42'),
(36, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-02 09:00:07', '2026-02-02 09:00:07'),
(37, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-02 09:00:19', '2026-02-02 09:00:19'),
(38, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #2 - HR Document Request', '2026-02-02 09:01:29', '2026-02-02 09:01:29'),
(39, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-02 09:01:35', '2026-02-02 09:01:35'),
(40, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-02 09:01:43', '2026-02-02 09:01:43'),
(41, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-03 00:47:58', '2026-02-03 00:47:58'),
(42, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-03 00:48:36', '2026-02-03 00:48:36'),
(43, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 00:51:34', '2026-02-03 00:51:34'),
(44, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Approve Request', 'Approved request #2 from Peter Dave Corpuz', '2026-02-03 00:54:28', '2026-02-03 00:54:28'),
(45, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 00:55:49', '2026-02-03 00:55:49'),
(46, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-03 00:56:02', '2026-02-03 00:56:02'),
(47, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #3 - HR Document Request', '2026-02-03 00:57:14', '2026-02-03 00:57:14'),
(48, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-03 00:57:23', '2026-02-03 00:57:23'),
(49, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 00:57:32', '2026-02-03 00:57:32'),
(50, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 01:06:02', '2026-02-03 01:06:02'),
(51, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-03 01:06:11', '2026-02-03 01:06:11'),
(52, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #4 - HR Document Request', '2026-02-03 01:07:45', '2026-02-03 01:07:45'),
(53, 'system', 'System', 'system@local', 'Request Assignment Failed', 'Request #4 has no assigned head for department: N/A', '2026-02-03 01:07:45', '2026-02-03 01:07:45'),
(54, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-03 01:07:59', '2026-02-03 01:07:59'),
(55, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 01:08:09', '2026-02-03 01:08:09'),
(56, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 01:13:36', '2026-02-03 01:13:36'),
(57, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-03 01:13:47', '2026-02-03 01:13:47'),
(58, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-03 01:17:29', '2026-02-03 01:17:29'),
(59, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 01:17:40', '2026-02-03 01:17:40'),
(60, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 01:18:01', '2026-02-03 01:18:01'),
(61, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-03 01:18:13', '2026-02-03 01:18:13'),
(62, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #5 - HR Document Request', '2026-02-03 01:19:53', '2026-02-03 01:19:53'),
(63, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-03 01:20:23', '2026-02-03 01:20:23'),
(64, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 01:20:36', '2026-02-03 01:20:36'),
(65, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Approve Request', 'Approved request #5 from Peter Dave Corpuz', '2026-02-03 01:21:19', '2026-02-03 01:21:19'),
(66, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Approve Request', 'Approved request #4 from Peter Dave Corpuz', '2026-02-03 01:26:33', '2026-02-03 01:26:33'),
(67, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Approve Request', 'Approved request #3 from Peter Dave Corpuz', '2026-02-03 01:29:45', '2026-02-03 01:29:45'),
(68, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 01:30:50', '2026-02-03 01:30:50'),
(69, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-03 01:31:04', '2026-02-03 01:31:04'),
(70, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #6 - HR Document Request', '2026-02-03 01:34:32', '2026-02-03 01:34:32'),
(71, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-03 01:34:39', '2026-02-03 01:34:39'),
(72, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 01:34:52', '2026-02-03 01:34:52'),
(73, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Approve Request', 'Approved request #6 from Peter Dave Corpuz', '2026-02-03 01:46:13', '2026-02-03 01:46:13'),
(74, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 01:46:22', '2026-02-03 01:46:22'),
(75, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-03 01:46:33', '2026-02-03 01:46:33'),
(76, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #7 - HR Document Request', '2026-02-03 01:48:25', '2026-02-03 01:48:25'),
(77, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-03 01:48:35', '2026-02-03 01:48:35'),
(78, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 01:48:47', '2026-02-03 01:48:47'),
(79, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 01:52:01', '2026-02-03 01:52:01'),
(80, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-03 01:52:18', '2026-02-03 01:52:18'),
(81, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-03 01:52:45', '2026-02-03 01:52:45'),
(82, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-03 01:54:01', '2026-02-03 01:54:01'),
(83, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Submit Request', 'Submitted request #8 - HR Document Request', '2026-02-03 01:54:59', '2026-02-03 01:54:59'),
(84, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-03 01:55:06', '2026-02-03 01:55:06'),
(85, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 01:55:17', '2026-02-03 01:55:17'),
(86, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 03:34:16', '2026-02-03 03:34:16'),
(87, 'head', 'Zyle Andre Pabelonio', 'zyle@gmail.com', 'Login', NULL, '2026-02-03 03:34:31', '2026-02-03 03:34:31'),
(88, 'head', 'Zyle Andre Pabelonio', 'zyle@gmail.com', 'Logout', NULL, '2026-02-03 03:34:47', '2026-02-03 03:34:47'),
(89, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 03:35:09', '2026-02-03 03:35:09'),
(90, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Approve Request', 'Approved request #7 from Peter Dave Corpuz', '2026-02-03 03:36:59', '2026-02-03 03:36:59'),
(91, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 03:37:17', '2026-02-03 03:37:17'),
(92, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-03 03:37:29', '2026-02-03 03:37:29'),
(93, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #9 - HR Document Request', '2026-02-03 03:38:28', '2026-02-03 03:38:28'),
(94, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-03 03:38:38', '2026-02-03 03:38:38'),
(95, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 03:38:49', '2026-02-03 03:38:49'),
(96, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Approve Request', 'Approved request #8 from Jeah Base Calumba', '2026-02-03 03:39:05', '2026-02-03 03:39:05'),
(97, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Approve Request', 'Approved request #9 from Peter Dave Corpuz', '2026-02-03 03:39:14', '2026-02-03 03:39:14'),
(98, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 03:40:15', '2026-02-03 03:40:15'),
(99, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-03 03:40:25', '2026-02-03 03:40:25'),
(100, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-03 05:09:13', '2026-02-03 05:09:13'),
(101, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 05:09:40', '2026-02-03 05:09:40'),
(102, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 05:10:53', '2026-02-03 05:10:53'),
(103, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-03 05:11:08', '2026-02-03 05:11:08'),
(104, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Submit Request', 'Submitted request #10 - HR Document Request', '2026-02-03 05:26:56', '2026-02-03 05:26:56'),
(105, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-03 05:27:05', '2026-02-03 05:27:05'),
(106, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 05:27:17', '2026-02-03 05:27:17'),
(107, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Approve Request', 'Approved request #10 from Jeah Base Calumba', '2026-02-03 05:27:39', '2026-02-03 05:27:39'),
(108, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 05:29:01', '2026-02-03 05:29:01'),
(109, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-03 05:29:11', '2026-02-03 05:29:11'),
(110, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-03 05:30:42', '2026-02-03 05:30:42'),
(111, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 05:30:53', '2026-02-03 05:30:53'),
(112, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 05:32:54', '2026-02-03 05:32:54'),
(113, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-03 05:33:07', '2026-02-03 05:33:07'),
(114, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-03 05:57:58', '2026-02-03 05:57:58'),
(115, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 05:58:09', '2026-02-03 05:58:09'),
(116, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 05:58:39', '2026-02-03 05:58:39'),
(117, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-03 05:58:58', '2026-02-03 05:58:58'),
(118, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-03 06:38:36', '2026-02-03 06:38:36'),
(119, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-03 06:39:15', '2026-02-03 06:39:15'),
(120, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-03 06:40:58', '2026-02-03 06:40:58'),
(121, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-03 06:51:17', '2026-02-03 06:51:17'),
(122, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-03 06:51:33', '2026-02-03 06:51:33'),
(123, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-03 06:53:32', '2026-02-03 06:53:32'),
(124, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-03 06:53:45', '2026-02-03 06:53:45'),
(125, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-03 07:00:22', '2026-02-03 07:00:22'),
(126, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-03 07:00:34', '2026-02-03 07:00:34'),
(127, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-03 07:02:01', '2026-02-03 07:02:01'),
(128, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 07:02:11', '2026-02-03 07:02:11'),
(129, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 07:02:32', '2026-02-03 07:02:32'),
(130, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-03 07:02:41', '2026-02-03 07:02:41'),
(131, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-03 07:18:47', '2026-02-03 07:18:47'),
(132, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-03 07:18:57', '2026-02-03 07:18:57'),
(133, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-03 07:20:05', '2026-02-03 07:20:05'),
(134, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-03 07:20:20', '2026-02-03 07:20:20'),
(135, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-03 07:34:23', '2026-02-03 07:34:23'),
(136, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 07:34:39', '2026-02-03 07:34:39'),
(137, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 07:34:56', '2026-02-03 07:34:56'),
(138, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-03 07:35:08', '2026-02-03 07:35:08'),
(139, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-03 08:07:04', '2026-02-03 08:07:04'),
(140, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-03 08:07:16', '2026-02-03 08:07:16'),
(141, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-03 08:07:38', '2026-02-03 08:07:38'),
(142, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-03 08:07:51', '2026-02-03 08:07:51'),
(143, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-03 08:08:36', '2026-02-03 08:08:36'),
(144, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-03 08:08:45', '2026-02-03 08:08:45'),
(145, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-03 08:10:27', '2026-02-03 08:10:27'),
(146, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 08:10:34', '2026-02-03 08:10:34'),
(147, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 08:10:48', '2026-02-03 08:10:48'),
(148, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-03 08:10:58', '2026-02-03 08:10:58'),
(149, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-03 08:11:37', '2026-02-03 08:11:37'),
(150, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-03 08:11:50', '2026-02-03 08:11:50'),
(151, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-03 08:11:57', '2026-02-03 08:11:57'),
(152, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-03 08:12:06', '2026-02-03 08:12:06'),
(153, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-03 08:13:33', '2026-02-03 08:13:33'),
(154, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-03 08:13:47', '2026-02-03 08:13:47'),
(155, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-03 08:14:49', '2026-02-03 08:14:49'),
(156, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-03 08:15:01', '2026-02-03 08:15:01'),
(157, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-03 08:20:58', '2026-02-03 08:20:58'),
(158, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-03 08:21:14', '2026-02-03 08:21:14'),
(159, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-03 08:21:42', '2026-02-03 08:21:42'),
(160, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-03 08:21:52', '2026-02-03 08:21:52'),
(161, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-03 08:22:01', '2026-02-03 08:22:01'),
(162, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-03 08:22:08', '2026-02-03 08:22:08'),
(163, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #11 - HR Document Request', '2026-02-03 08:23:48', '2026-02-03 08:23:48'),
(164, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-03 08:23:54', '2026-02-03 08:23:54'),
(165, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 08:24:03', '2026-02-03 08:24:03'),
(166, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Approve Request', 'Approved request #11 from Peter Dave Corpuz', '2026-02-03 08:24:20', '2026-02-03 08:24:20'),
(167, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 08:24:31', '2026-02-03 08:24:31'),
(168, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-03 08:24:39', '2026-02-03 08:24:39'),
(169, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #12 - HR Document Request', '2026-02-03 08:34:16', '2026-02-03 08:34:16'),
(170, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-03 08:35:14', '2026-02-03 08:35:14'),
(171, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-03 08:35:26', '2026-02-03 08:35:26'),
(172, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Approve Request', 'Approved request #12 from Peter Dave Corpuz', '2026-02-03 08:35:56', '2026-02-03 08:35:56'),
(173, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-03 08:36:12', '2026-02-03 08:36:12'),
(174, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-03 08:36:25', '2026-02-03 08:36:25'),
(175, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-03 08:37:11', '2026-02-03 08:37:11'),
(176, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-03 08:37:24', '2026-02-03 08:37:24'),
(177, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-03 08:37:58', '2026-02-03 08:37:58'),
(178, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-03 08:38:11', '2026-02-03 08:38:11'),
(179, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-03 08:38:58', '2026-02-03 08:38:58'),
(180, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-03 08:39:11', '2026-02-03 08:39:11'),
(181, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-04 00:50:13', '2026-02-04 00:50:13'),
(182, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-04 01:04:15', '2026-02-04 01:04:15'),
(183, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-04 01:04:24', '2026-02-04 01:04:24'),
(184, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-04 01:08:09', '2026-02-04 01:08:09'),
(185, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 01:08:19', '2026-02-04 01:08:19'),
(186, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #13 - HR Document Request', '2026-02-04 01:15:40', '2026-02-04 01:15:40'),
(187, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 01:15:46', '2026-02-04 01:15:46'),
(188, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-04 01:15:56', '2026-02-04 01:15:56'),
(189, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Approve Request', 'Approved request #13 from Peter Dave Corpuz', '2026-02-04 01:16:05', '2026-02-04 01:16:05'),
(190, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-04 01:16:12', '2026-02-04 01:16:12'),
(191, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 01:16:21', '2026-02-04 01:16:21'),
(192, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 01:25:07', '2026-02-04 01:25:07'),
(193, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-04 01:25:15', '2026-02-04 01:25:15'),
(194, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-04 01:27:45', '2026-02-04 01:27:45'),
(195, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 01:27:52', '2026-02-04 01:27:52'),
(196, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 01:28:24', '2026-02-04 01:28:24'),
(197, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-04 01:28:32', '2026-02-04 01:28:32'),
(198, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-04 01:29:51', '2026-02-04 01:29:51'),
(199, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-04 01:29:59', '2026-02-04 01:29:59'),
(200, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-04 01:30:20', '2026-02-04 01:30:20'),
(201, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 01:30:29', '2026-02-04 01:30:29'),
(202, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 01:33:30', '2026-02-04 01:33:30'),
(203, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-04 01:33:46', '2026-02-04 01:33:46'),
(204, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-04 01:38:18', '2026-02-04 01:38:18'),
(205, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-04 01:38:34', '2026-02-04 01:38:34'),
(206, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-04 01:38:45', '2026-02-04 01:38:45'),
(207, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 01:38:57', '2026-02-04 01:38:57'),
(208, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 01:42:19', '2026-02-04 01:42:19'),
(209, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-04 01:42:28', '2026-02-04 01:42:28'),
(210, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Logout', NULL, '2026-02-04 01:42:52', '2026-02-04 01:42:52'),
(211, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-04 01:43:03', '2026-02-04 01:43:03'),
(212, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-04 01:43:31', '2026-02-04 01:43:31'),
(213, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 01:43:51', '2026-02-04 01:43:51'),
(214, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 02:20:38', '2026-02-04 02:20:38'),
(215, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-04 02:20:45', '2026-02-04 02:20:45'),
(216, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-04 02:24:43', '2026-02-04 02:24:43'),
(217, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-04 02:45:34', '2026-02-04 02:45:34'),
(218, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Login', NULL, '2026-02-04 02:45:57', '2026-02-04 02:45:57'),
(219, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Edit Profile', NULL, '2026-02-04 02:46:34', '2026-02-04 02:46:34'),
(220, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Logout', NULL, '2026-02-04 02:46:37', '2026-02-04 02:46:37'),
(221, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-04 02:46:43', '2026-02-04 02:46:43'),
(222, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-04 02:48:29', '2026-02-04 02:48:29'),
(223, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Login', NULL, '2026-02-04 02:48:45', '2026-02-04 02:48:45'),
(224, 'head', 'Juliana Kate dela Rama', 'jk@gmail.com', 'Change Password', NULL, '2026-02-04 02:49:31', '2026-02-04 02:49:31'),
(225, 'head', 'Human Resources', 'hr@gmail.com', 'Edit Profile', NULL, '2026-02-04 02:49:56', '2026-02-04 02:49:56'),
(226, 'head', 'Human Resources', 'hr@gmail.com', 'Logout', NULL, '2026-02-04 02:50:06', '2026-02-04 02:50:06'),
(227, 'head', 'Supplies Supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-04 02:50:19', '2026-02-04 02:50:19'),
(228, 'head', 'Supplies Supplies', 'supplies@gmail.com', 'Change Password', NULL, '2026-02-04 02:50:55', '2026-02-04 02:50:55'),
(229, 'head', 'Nel Marie', 'nel@gmail.com', 'Edit Profile', NULL, '2026-02-04 02:51:15', '2026-02-04 02:51:15'),
(230, 'head', 'Nel Marie', 'nel@gmail.com', 'Logout', NULL, '2026-02-04 02:51:33', '2026-02-04 02:51:33'),
(231, 'head', 'Human Resources', 'hr@gmail.com', 'Login', NULL, '2026-02-04 02:51:58', '2026-02-04 02:51:58'),
(232, 'head', 'Human Resources', 'hr@gmail.com', 'Change Password', NULL, '2026-02-04 02:53:04', '2026-02-04 02:53:04'),
(233, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Edit Profile', NULL, '2026-02-04 02:53:24', '2026-02-04 02:53:24'),
(234, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-04 02:58:27', '2026-02-04 02:58:27'),
(235, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-04 02:58:36', '2026-02-04 02:58:36'),
(236, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-04 02:58:45', '2026-02-04 02:58:45'),
(237, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 02:59:07', '2026-02-04 02:59:07'),
(238, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-04 03:00:15', '2026-02-04 03:00:15'),
(239, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 03:00:24', '2026-02-04 03:00:24'),
(240, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #14 - HR Document Request', '2026-02-04 03:01:26', '2026-02-04 03:01:26'),
(241, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 03:01:31', '2026-02-04 03:01:31'),
(242, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 03:01:39', '2026-02-04 03:01:39'),
(243, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Reject Request', 'Rejected request #14 from Peter Dave Corpuz', '2026-02-04 03:01:46', '2026-02-04 03:01:46'),
(244, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-04 03:24:55', '2026-02-04 03:24:55'),
(245, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-04 03:25:05', '2026-02-04 03:25:05'),
(246, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-04 03:25:10', '2026-02-04 03:25:10'),
(247, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 03:25:34', '2026-02-04 03:25:34'),
(248, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 03:33:17', '2026-02-04 03:33:17'),
(249, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 03:33:29', '2026-02-04 03:33:29'),
(250, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 03:34:02', '2026-02-04 03:34:02'),
(251, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-04 03:34:43', '2026-02-04 03:34:43'),
(252, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-04 03:35:03', '2026-02-04 03:35:03'),
(253, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-04 03:35:44', '2026-02-04 03:35:44'),
(254, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 03:35:52', '2026-02-04 03:35:52'),
(255, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-04 03:36:05', '2026-02-04 03:36:05'),
(256, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-04 03:36:25', '2026-02-04 03:36:25'),
(257, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 03:36:33', '2026-02-04 03:36:33'),
(258, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-04 03:39:03', '2026-02-04 03:39:03'),
(259, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-04 03:39:13', '2026-02-04 03:39:13'),
(260, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Submit Request', 'Submitted request #15 - HR Document Request', '2026-02-04 03:39:46', '2026-02-04 03:39:46'),
(261, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-04 03:39:50', '2026-02-04 03:39:50'),
(262, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 03:40:00', '2026-02-04 03:40:00'),
(263, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 03:40:23', '2026-02-04 03:40:23'),
(264, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 03:43:05', '2026-02-04 03:43:05'),
(265, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 03:43:21', '2026-02-04 03:43:21'),
(266, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 03:47:54', '2026-02-04 03:47:54'),
(267, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-04 03:48:29', '2026-02-04 03:48:29'),
(268, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-04 03:48:38', '2026-02-04 03:48:38'),
(269, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 03:48:50', '2026-02-04 03:48:50'),
(270, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-04 03:49:44', '2026-02-04 03:49:44'),
(271, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Login', NULL, '2026-02-04 03:50:00', '2026-02-04 03:50:00'),
(272, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Logout', NULL, '2026-02-04 03:50:10', '2026-02-04 03:50:10'),
(273, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 03:50:38', '2026-02-04 03:50:38'),
(274, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #16 - HR Document Request', '2026-02-04 05:22:31', '2026-02-04 05:22:31'),
(275, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 05:22:36', '2026-02-04 05:22:36'),
(276, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 05:22:45', '2026-02-04 05:22:45'),
(277, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-04 05:22:59', '2026-02-04 05:22:59'),
(278, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 05:23:10', '2026-02-04 05:23:10'),
(279, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 05:36:37', '2026-02-04 05:36:37'),
(280, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 06:38:47', '2026-02-04 06:38:47'),
(281, 'head', 'Budget Budget', 'budget@gmail.com', 'Login', NULL, '2026-02-04 06:39:08', '2026-02-04 06:39:08'),
(282, 'head', 'Budget Budget', 'budget@gmail.com', 'Change Password', NULL, '2026-02-04 06:39:53', '2026-02-04 06:39:53'),
(283, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Edit Profile', NULL, '2026-02-04 06:40:15', '2026-02-04 06:40:15'),
(284, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-04 06:45:00', '2026-02-04 06:45:00'),
(285, 'head', 'Zyle Andre Pabelonio', 'zyle@gmail.com', 'Login', NULL, '2026-02-04 06:45:18', '2026-02-04 06:45:18'),
(286, 'head', 'Zyle Andre Pabelonio', 'zyle@gmail.com', 'Change Password', NULL, '2026-02-04 06:45:32', '2026-02-04 06:45:32'),
(287, 'head', 'Nashimah Guro', 'nash@gmail.com', 'Edit Profile', NULL, '2026-02-04 06:45:56', '2026-02-04 06:45:56'),
(288, 'head', 'Nashimah Guro', 'nash@gmail.com', 'Logout', NULL, '2026-02-04 06:46:02', '2026-02-04 06:46:02'),
(289, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 06:46:11', '2026-02-04 06:46:11'),
(290, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 06:46:23', '2026-02-04 06:46:23'),
(291, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-04 06:46:50', '2026-02-04 06:46:50'),
(292, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-04 06:52:31', '2026-02-04 06:52:31'),
(293, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-04 06:52:38', '2026-02-04 06:52:38'),
(294, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-04 06:53:52', '2026-02-04 06:53:52'),
(295, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-04 06:54:03', '2026-02-04 06:54:03'),
(296, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-04 06:57:07', '2026-02-04 06:57:07'),
(297, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-04 06:57:17', '2026-02-04 06:57:17'),
(298, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-04 06:57:26', '2026-02-04 06:57:26'),
(299, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-04 06:57:35', '2026-02-04 06:57:35'),
(300, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-04 07:04:16', '2026-02-04 07:04:16'),
(301, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 07:04:28', '2026-02-04 07:04:28'),
(302, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 07:06:00', '2026-02-04 07:06:00'),
(303, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-04 07:06:10', '2026-02-04 07:06:10'),
(304, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-04 07:06:24', '2026-02-04 07:06:24'),
(305, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 07:06:32', '2026-02-04 07:06:32'),
(306, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 07:07:14', '2026-02-04 07:07:14'),
(307, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-04 07:07:21', '2026-02-04 07:07:21'),
(308, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-04 07:10:28', '2026-02-04 07:10:28'),
(309, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-04 07:10:35', '2026-02-04 07:10:35'),
(310, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-04 07:13:23', '2026-02-04 07:13:23'),
(311, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-04 07:13:32', '2026-02-04 07:13:32'),
(312, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-04 07:15:59', '2026-02-04 07:15:59'),
(313, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 07:16:09', '2026-02-04 07:16:09'),
(314, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 07:16:45', '2026-02-04 07:16:45'),
(315, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-04 07:16:53', '2026-02-04 07:16:53'),
(316, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-04 07:19:16', '2026-02-04 07:19:16'),
(317, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-04 07:19:23', '2026-02-04 07:19:23'),
(318, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-04 07:20:07', '2026-02-04 07:20:07'),
(319, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-04 07:20:16', '2026-02-04 07:20:16'),
(320, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-04 07:24:45', '2026-02-04 07:24:45'),
(321, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 07:24:52', '2026-02-04 07:24:52'),
(322, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 07:25:00', '2026-02-04 07:25:00'),
(323, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-04 07:25:11', '2026-02-04 07:25:11'),
(324, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-04 07:25:15', '2026-02-04 07:25:15'),
(325, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-04 07:25:29', '2026-02-04 07:25:29'),
(326, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-04 07:30:21', '2026-02-04 07:30:21'),
(327, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-04 07:30:28', '2026-02-04 07:30:28'),
(328, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-04 07:30:57', '2026-02-04 07:30:57'),
(329, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-04 07:31:07', '2026-02-04 07:31:07'),
(330, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-04 07:31:44', '2026-02-04 07:31:44'),
(331, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 07:31:53', '2026-02-04 07:31:53'),
(332, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 07:32:25', '2026-02-04 07:32:25'),
(333, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-04 07:32:43', '2026-02-04 07:32:43'),
(334, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-04 07:39:34', '2026-02-04 07:39:34'),
(335, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 07:39:41', '2026-02-04 07:39:41'),
(336, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 07:40:09', '2026-02-04 07:40:09'),
(337, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-04 07:40:16', '2026-02-04 07:40:16'),
(338, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-04 07:40:45', '2026-02-04 07:40:45'),
(339, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-04 07:40:55', '2026-02-04 07:40:55'),
(340, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-04 07:43:55', '2026-02-04 07:43:55'),
(341, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-04 07:44:02', '2026-02-04 07:44:02'),
(342, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-04 08:23:35', '2026-02-04 08:23:35'),
(343, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-04 08:25:39', '2026-02-04 08:25:39'),
(344, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-04 08:25:42', '2026-02-04 08:25:42'),
(345, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-04 08:25:51', '2026-02-04 08:25:51'),
(346, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-09 00:58:20', '2026-02-09 00:58:20'),
(347, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-09 00:58:31', '2026-02-09 00:58:31'),
(348, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-09 00:59:04', '2026-02-09 00:59:04'),
(349, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-09 01:23:28', '2026-02-09 01:23:28'),
(350, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-09 01:23:42', '2026-02-09 01:23:42'),
(351, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-09 01:25:04', '2026-02-09 01:25:04'),
(352, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-09 01:25:57', '2026-02-09 01:25:57'),
(353, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-09 01:32:38', '2026-02-09 01:32:38'),
(354, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-09 01:32:49', '2026-02-09 01:32:49'),
(355, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-09 01:33:06', '2026-02-09 01:33:06'),
(356, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-09 01:33:19', '2026-02-09 01:33:19'),
(357, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-09 01:41:02', '2026-02-09 01:41:02'),
(358, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-09 01:41:16', '2026-02-09 01:41:16'),
(359, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-09 01:41:40', '2026-02-09 01:41:40'),
(360, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-09 01:43:43', '2026-02-09 01:43:43'),
(361, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-09 01:45:04', '2026-02-09 01:45:04'),
(362, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-09 01:45:12', '2026-02-09 01:45:12'),
(363, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-09 01:53:03', '2026-02-09 01:53:03'),
(364, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-09 01:53:12', '2026-02-09 01:53:12'),
(365, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-09 01:54:18', '2026-02-09 01:54:18'),
(366, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-09 01:54:59', '2026-02-09 01:54:59'),
(367, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-09 02:18:05', '2026-02-09 02:18:05'),
(368, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-09 02:18:14', '2026-02-09 02:18:14'),
(369, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-09 02:18:41', '2026-02-09 02:18:41'),
(370, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-09 02:18:52', '2026-02-09 02:18:52'),
(371, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-09 02:20:02', '2026-02-09 02:20:02'),
(372, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-09 02:20:10', '2026-02-09 02:20:10'),
(373, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-09 02:20:43', '2026-02-09 02:20:43'),
(374, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-09 02:20:55', '2026-02-09 02:20:55'),
(375, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-09 02:52:24', '2026-02-09 02:52:24'),
(376, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-09 02:52:54', '2026-02-09 02:52:54'),
(377, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-09 03:15:43', '2026-02-09 03:15:43'),
(378, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-09 03:16:05', '2026-02-09 03:16:05'),
(379, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-09 03:16:27', '2026-02-09 03:16:27'),
(380, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-09 03:16:51', '2026-02-09 03:16:51'),
(381, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-09 03:56:24', '2026-02-09 03:56:24'),
(382, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-09 03:56:34', '2026-02-09 03:56:34'),
(383, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-09 03:57:53', '2026-02-09 03:57:53'),
(384, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-09 03:58:04', '2026-02-09 03:58:04'),
(385, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-09 04:06:47', '2026-02-09 04:06:47'),
(386, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-09 04:07:04', '2026-02-09 04:07:04'),
(387, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-09 04:07:54', '2026-02-09 04:07:54'),
(388, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-09 04:08:06', '2026-02-09 04:08:06'),
(389, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-09 04:09:07', '2026-02-09 04:09:07'),
(390, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-09 04:09:19', '2026-02-09 04:09:19'),
(391, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-09 04:10:01', '2026-02-09 04:10:01'),
(392, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-09 04:10:13', '2026-02-09 04:10:13'),
(393, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-09 04:52:49', '2026-02-09 04:52:49'),
(394, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-09 04:53:02', '2026-02-09 04:53:02'),
(395, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-09 06:05:13', '2026-02-09 06:05:13'),
(396, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-09 06:06:47', '2026-02-09 06:06:47'),
(397, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-09 06:24:39', '2026-02-09 06:24:39'),
(398, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-09 06:36:41', '2026-02-09 06:36:41'),
(399, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #17 - HR Document Request', '2026-02-09 06:37:06', '2026-02-09 06:37:06'),
(400, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #18 - HR Document Request', '2026-02-09 06:38:55', '2026-02-09 06:38:55'),
(401, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #19 - HR Document Request', '2026-02-09 06:51:07', '2026-02-09 06:51:07'),
(402, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #20 - HR Document Request', '2026-02-09 06:53:04', '2026-02-09 06:53:04'),
(403, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #20 from Peter Dave Corpuz', '2026-02-09 06:54:00', '2026-02-09 06:54:00'),
(404, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Reject Request', 'Rejected request #19 from Peter Dave Corpuz', '2026-02-09 06:56:30', '2026-02-09 06:56:30'),
(405, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #21 - HR Document Request', '2026-02-09 07:14:05', '2026-02-09 07:14:05'),
(406, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #22 - HR Document Request', '2026-02-09 07:14:15', '2026-02-09 07:14:15'),
(407, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #23 - HR Document Request', '2026-02-09 07:14:36', '2026-02-09 07:14:36'),
(408, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-09 07:16:45', '2026-02-09 07:16:45'),
(409, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-09 07:17:06', '2026-02-09 07:17:06');
INSERT INTO `audit_logs` (`id`, `role`, `user_name`, `email`, `action`, `details`, `created_at`, `updated_at`) VALUES
(410, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-09 07:36:10', '2026-02-09 07:36:10'),
(411, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Login', NULL, '2026-02-09 07:36:43', '2026-02-09 07:36:43'),
(412, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-09 08:47:25', '2026-02-09 08:47:25'),
(413, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-09 08:59:42', '2026-02-09 08:59:42'),
(414, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-10 00:48:00', '2026-02-10 00:48:00'),
(415, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-10 00:48:41', '2026-02-10 00:48:41'),
(416, 'head', 'supplies supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-10 00:49:01', '2026-02-10 00:49:01'),
(417, 'head', 'supplies supplies', 'supplies@gmail.com', 'Logout', NULL, '2026-02-10 00:49:44', '2026-02-10 00:49:44'),
(418, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-10 00:50:40', '2026-02-10 00:50:40'),
(419, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-10 00:50:51', '2026-02-10 00:50:51'),
(420, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-10 00:51:46', '2026-02-10 00:51:46'),
(421, 'employee', 'employee employee', 'employee@sample.com', 'Logout', NULL, '2026-02-10 00:53:27', '2026-02-10 00:53:27'),
(422, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-10 00:54:45', '2026-02-10 00:54:45'),
(423, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-10 00:55:36', '2026-02-10 00:55:36'),
(424, 'head', 'budget budget', 'budget@gmail.com', 'Login', NULL, '2026-02-10 00:55:46', '2026-02-10 00:55:46'),
(425, 'head', 'budget budget', 'budget@gmail.com', 'Logout', NULL, '2026-02-10 00:57:43', '2026-02-10 00:57:43'),
(426, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-10 00:59:42', '2026-02-10 00:59:42'),
(427, 'employee', 'employee employee', 'employee@sample.com', 'Logout', NULL, '2026-02-10 01:21:22', '2026-02-10 01:21:22'),
(428, 'head', 'supplies supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-10 01:21:34', '2026-02-10 01:21:34'),
(429, 'head', 'supplies supplies', 'supplies@gmail.com', 'Logout', NULL, '2026-02-10 01:34:55', '2026-02-10 01:34:55'),
(430, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-02-10 01:36:51', '2026-02-10 01:36:51'),
(431, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-10 02:55:03', '2026-02-10 02:55:03'),
(432, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-10 02:56:31', '2026-02-10 02:56:31'),
(433, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-10 02:56:40', '2026-02-10 02:56:40'),
(434, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-10 02:57:34', '2026-02-10 02:57:34'),
(435, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-10 02:57:43', '2026-02-10 02:57:43'),
(436, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-10 02:59:17', '2026-02-10 02:59:17'),
(437, 'head', 'supplies supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-10 02:59:36', '2026-02-10 02:59:36'),
(438, 'head', 'supplies supplies', 'supplies@gmail.com', 'Logout', NULL, '2026-02-10 02:59:55', '2026-02-10 02:59:55'),
(439, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-10 03:00:05', '2026-02-10 03:00:05'),
(440, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-10 03:18:38', '2026-02-10 03:18:38'),
(441, 'head', 'supplies supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-10 03:18:50', '2026-02-10 03:18:50'),
(442, 'head', 'supplies supplies', 'supplies@gmail.com', 'Logout', NULL, '2026-02-10 03:26:50', '2026-02-10 03:26:50'),
(443, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-10 03:27:00', '2026-02-10 03:27:00'),
(444, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-10 05:38:45', '2026-02-10 05:38:45'),
(445, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-10 05:39:08', '2026-02-10 05:39:08'),
(446, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-02-10 05:45:34', '2026-02-10 05:45:34'),
(447, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-10 05:45:45', '2026-02-10 05:45:45'),
(448, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-10 06:23:59', '2026-02-10 06:23:59'),
(449, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-10 06:24:11', '2026-02-10 06:24:11'),
(450, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-10 07:00:21', '2026-02-10 07:00:21'),
(451, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-10 07:00:54', '2026-02-10 07:00:54'),
(452, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #24 - HR Document Request', '2026-02-10 07:01:44', '2026-02-10 07:01:44'),
(453, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #25 - HR Document Request', '2026-02-10 07:05:39', '2026-02-10 07:05:39'),
(454, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #26 - HR Document Request', '2026-02-10 07:06:31', '2026-02-10 07:06:31'),
(455, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #27 - HR Document Request', '2026-02-10 07:07:58', '2026-02-10 07:07:58'),
(456, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #28 - HR Document Request', '2026-02-10 07:13:09', '2026-02-10 07:13:09'),
(457, 'employee', 'employee employee', 'employee@sample.com', 'Logout', NULL, '2026-02-10 07:35:38', '2026-02-10 07:35:38'),
(458, 'head', 'budget budget', 'budget@gmail.com', 'Login', NULL, '2026-02-10 07:36:15', '2026-02-10 07:36:15'),
(459, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-10 07:37:10', '2026-02-10 07:37:10'),
(460, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-10 07:37:26', '2026-02-10 07:37:26'),
(461, 'employee', 'employee employee', 'employee@sample.com', 'Logout', NULL, '2026-02-10 07:47:42', '2026-02-10 07:47:42'),
(462, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-10 07:48:16', '2026-02-10 07:48:16'),
(463, 'head', 'budget budget', 'budget@gmail.com', 'Logout', NULL, '2026-02-10 08:28:12', '2026-02-10 08:28:12'),
(464, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-10 08:28:29', '2026-02-10 08:28:29'),
(465, 'employee', 'employee employee', 'employee@sample.com', 'Logout', NULL, '2026-02-10 08:28:41', '2026-02-10 08:28:41'),
(466, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-10 08:28:48', '2026-02-10 08:28:48'),
(467, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-10 08:28:55', '2026-02-10 08:28:55'),
(468, 'head', 'budget budget', 'budget@gmail.com', 'Login', NULL, '2026-02-10 08:35:40', '2026-02-10 08:35:40'),
(469, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-11 00:24:02', '2026-02-11 00:24:02'),
(470, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-11 00:26:03', '2026-02-11 00:26:03'),
(471, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-11 00:46:18', '2026-02-11 00:46:18'),
(472, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #29 - HR Document Request', '2026-02-11 00:48:35', '2026-02-11 00:48:35'),
(473, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #30 - HR Document Request', '2026-02-11 00:48:54', '2026-02-11 00:48:54'),
(474, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-11 01:23:03', '2026-02-11 01:23:03'),
(475, 'employee', 'employee employee', 'employee@sample.com', 'Logout', NULL, '2026-02-11 01:45:38', '2026-02-11 01:45:38'),
(476, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-11 06:02:57', '2026-02-11 06:02:57'),
(477, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-11 06:34:04', '2026-02-11 06:34:04'),
(478, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-11 06:34:54', '2026-02-11 06:34:54'),
(479, 'head', 'procurement pr', 'pr@sample.com', 'Login', NULL, '2026-02-11 06:35:04', '2026-02-11 06:35:04'),
(480, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-12 00:45:42', '2026-02-12 00:45:42'),
(481, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Reject Request', 'Rejected request #30 from employee employee', '2026-02-12 00:55:11', '2026-02-12 00:55:11'),
(482, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Reject Request', 'Rejected request #29 from employee employee', '2026-02-12 00:59:58', '2026-02-12 00:59:58'),
(483, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #28 from employee employee', '2026-02-12 01:06:24', '2026-02-12 01:06:24'),
(484, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #27 from employee employee', '2026-02-12 01:06:34', '2026-02-12 01:06:34'),
(485, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #26 from employee employee', '2026-02-12 01:06:54', '2026-02-12 01:06:54'),
(486, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-12 01:07:39', '2026-02-12 01:07:39'),
(487, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-12 01:08:03', '2026-02-12 01:08:03'),
(488, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-12 01:08:13', '2026-02-12 01:08:13'),
(489, 'employee', 'employee employee', 'employee@sample.com', 'Logout', NULL, '2026-02-12 01:13:07', '2026-02-12 01:13:07'),
(490, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-12 01:36:19', '2026-02-12 01:36:19'),
(491, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-12 01:36:31', '2026-02-12 01:36:31'),
(492, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-12 01:38:41', '2026-02-12 01:38:41'),
(493, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-12 01:39:05', '2026-02-12 01:39:05'),
(494, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-12 01:53:22', '2026-02-12 01:53:22'),
(495, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-12 01:55:36', '2026-02-12 01:55:36'),
(496, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-12 02:26:53', '2026-02-12 02:26:53'),
(497, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-12 02:27:04', '2026-02-12 02:27:04'),
(498, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Reject Request', 'Rejected request #25 from employee employee. Reason: Already submited', '2026-02-12 02:49:06', '2026-02-12 02:49:06'),
(499, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Reject Request', 'Rejected request #24 from employee employee. Reason: duplicate ted', '2026-02-12 02:55:33', '2026-02-12 02:55:33'),
(500, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #31 - HR Document Request', '2026-02-12 05:33:34', '2026-02-12 05:33:34'),
(501, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-12 05:33:50', '2026-02-12 05:33:50'),
(502, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-12 06:49:46', '2026-02-12 06:49:46'),
(503, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-12 06:49:53', '2026-02-12 06:49:53'),
(504, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #32 - HR Document Request', '2026-02-12 07:07:11', '2026-02-12 07:07:11'),
(505, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-12 07:07:16', '2026-02-12 07:07:16'),
(506, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-12 07:07:30', '2026-02-12 07:07:30'),
(507, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #32 from employee employee', '2026-02-12 07:08:25', '2026-02-12 07:08:25'),
(508, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #33 - HR Document Request', '2026-02-12 07:26:13', '2026-02-12 07:26:13'),
(509, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #33 from employee employee', '2026-02-12 07:31:30', '2026-02-12 07:31:30'),
(510, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #34 - HR Document Request', '2026-02-12 07:38:01', '2026-02-12 07:38:01'),
(511, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #34 from employee employee', '2026-02-12 07:38:38', '2026-02-12 07:38:38'),
(512, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #35 - HR Document Request', '2026-02-12 08:23:41', '2026-02-12 08:23:41'),
(513, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-12 08:25:07', '2026-02-12 08:25:07'),
(514, 'head', 'budget budget', 'budget@gmail.com', 'Login', NULL, '2026-02-12 08:25:21', '2026-02-12 08:25:21'),
(515, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-13 01:17:03', '2026-02-13 01:17:03'),
(516, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-13 02:28:23', '2026-02-13 02:28:23'),
(517, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-20 08:02:10', '2026-02-20 08:02:10'),
(518, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-20 15:21:37', '2026-02-20 15:21:37'),
(519, 'employee', 'employee employee', 'employee@sample.com', 'Logout', NULL, '2026-02-20 15:22:03', '2026-02-20 15:22:03'),
(520, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-20 15:22:13', '2026-02-20 15:22:13'),
(521, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-21 12:31:28', '2026-02-21 12:31:28'),
(522, 'employee', 'employee employee', 'employee@sample.com', 'Logout', NULL, '2026-02-21 12:31:49', '2026-02-21 12:31:49'),
(523, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-21 12:31:59', '2026-02-21 12:31:59'),
(524, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-21 15:02:03', '2026-02-21 15:02:03'),
(525, 'head', 'budget budget', 'budget@gmail.com', 'Login', NULL, '2026-02-21 15:11:03', '2026-02-21 15:11:03'),
(526, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-23 01:29:05', '2026-02-23 01:29:05'),
(527, 'employee', 'employee employee', 'employee@sample.com', 'Logout', NULL, '2026-02-23 01:53:17', '2026-02-23 01:53:17'),
(528, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-23 01:53:27', '2026-02-23 01:53:27'),
(529, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-23 01:56:19', '2026-02-23 01:56:19'),
(530, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-23 02:00:22', '2026-02-23 02:00:22'),
(531, 'head', 'supplies supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-23 03:05:43', '2026-02-23 03:05:43'),
(532, 'head', 'supplies supplies', 'supplies@gmail.com', 'Logout', NULL, '2026-02-23 03:09:17', '2026-02-23 03:09:17'),
(533, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-23 03:09:28', '2026-02-23 03:09:28'),
(534, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-23 03:36:30', '2026-02-23 03:36:30'),
(535, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-23 03:57:07', '2026-02-23 03:57:07'),
(536, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-23 04:22:48', '2026-02-23 04:22:48'),
(537, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-23 04:23:20', '2026-02-23 04:23:20'),
(538, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-23 04:45:45', '2026-02-23 04:45:45'),
(539, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-23 04:54:26', '2026-02-23 04:54:26'),
(540, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-23 05:16:23', '2026-02-23 05:16:23'),
(541, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-23 05:34:52', '2026-02-23 05:34:52'),
(542, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-23 05:34:59', '2026-02-23 05:34:59'),
(543, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-23 06:08:59', '2026-02-23 06:08:59'),
(544, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-23 06:09:07', '2026-02-23 06:09:07'),
(545, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-23 06:10:20', '2026-02-23 06:10:20'),
(546, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-23 06:10:28', '2026-02-23 06:10:28'),
(547, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-23 06:53:10', '2026-02-23 06:53:10'),
(548, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-23 06:53:27', '2026-02-23 06:53:27'),
(549, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-23 06:54:52', '2026-02-23 06:54:52'),
(550, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-23 06:55:08', '2026-02-23 06:55:08'),
(551, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-23 07:11:10', '2026-02-23 07:11:10'),
(552, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #26 - HR Document Request', '2026-02-23 08:01:48', '2026-02-23 08:01:48'),
(553, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #27 - HR Document Request', '2026-02-23 08:02:16', '2026-02-23 08:02:16'),
(554, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #27 from Peter Dave Corpuz', '2026-02-23 08:03:44', '2026-02-23 08:03:44'),
(555, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #1 - HR Document Request', '2026-02-23 08:07:34', '2026-02-23 08:07:34'),
(556, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #1 from Peter Dave Corpuz', '2026-02-23 08:07:43', '2026-02-23 08:07:43');

-- --------------------------------------------------------

--
-- Table structure for table `budget_requests`
--

CREATE TABLE `budget_requests` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `pcv_no` varchar(255) NOT NULL,
  `pcv_date` date NOT NULL,
  `entity_name` varchar(255) NOT NULL,
  `fund_cluster` varchar(255) NOT NULL,
  `department` varchar(255) NOT NULL DEFAULT 'Budget',
  `payee_office` varchar(255) NOT NULL,
  `address` text NOT NULL,
  `responsibility_center_code` varchar(255) NOT NULL,
  `particulars` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`particulars`)),
  `amounts` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`amounts`)),
  `requested_by_name` varchar(255) NOT NULL,
  `requested_by_position` varchar(255) NOT NULL,
  `approved_by_name` varchar(255) NOT NULL,
  `approved_by_position` varchar(255) NOT NULL,
  `paid_by_name` varchar(255) NOT NULL,
  `paid_by_position` varchar(255) NOT NULL,
  `cash_received_by` varchar(255) NOT NULL,
  `payee_name` varchar(255) NOT NULL,
  `payee_date` date NOT NULL,
  `total_amount_granted` varchar(255) NOT NULL,
  `or_invoice_no` varchar(255) NOT NULL,
  `amount_refunded` varchar(255) NOT NULL,
  `status` varchar(255) NOT NULL DEFAULT 'submitted',
  `approved_by_id` bigint(20) UNSIGNED DEFAULT NULL,
  `rejected_by_id` bigint(20) UNSIGNED DEFAULT NULL,
  `approval_notes` text DEFAULT NULL,
  `rejection_reason` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `budget_requests`
--

INSERT INTO `budget_requests` (`id`, `user_id`, `pcv_no`, `pcv_date`, `entity_name`, `fund_cluster`, `department`, `payee_office`, `address`, `responsibility_center_code`, `particulars`, `amounts`, `requested_by_name`, `requested_by_position`, `approved_by_name`, `approved_by_position`, `paid_by_name`, `paid_by_position`, `cash_received_by`, `payee_name`, `payee_date`, `total_amount_granted`, `or_invoice_no`, `amount_refunded`, `status`, `approved_by_id`, `rejected_by_id`, `approval_notes`, `rejection_reason`, `created_at`, `updated_at`) VALUES
(1, 1, 'PCV-2026-02-00001', '2026-02-04', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Balubal, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"10000\"]', 'Peter Dave Galang Corpuz', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-04', '', '', '', 'approved', 5, NULL, 'okay', NULL, '2026-02-04 06:38:17', '2026-02-04 07:23:44'),
(2, 2, 'PCV-2026-02-00002', '2026-02-04', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Jeah Base Calumba', 'Patag, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"7000\"]', 'Jeah Base Calumba', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Jeah Base Calumba', 'Jeah Base Calumba', '2026-02-04', '', '', '', 'approved', 5, NULL, NULL, NULL, '2026-02-04 06:53:08', '2026-02-04 07:24:11'),
(3, 2, 'PCV-2026-02-00003', '2026-02-04', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Jeah Base Calumba', 'Patag, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"5000\"]', 'Jeah Base Calumba', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Jeah Base Calumba', 'Jeah Base Calumba', '2026-02-04', '', '', '', 'approved', 5, NULL, 'okay', NULL, '2026-02-04 07:11:03', '2026-02-04 07:25:41'),
(4, 2, 'PCV-2026-02-00004', '2026-02-04', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Jeah Base Calumba', 'Patag, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"5000\"]', 'Jeah Base Calumba', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Jeah Base Calumba', 'Jeah Base Calumba', '2026-02-04', '', '', '', 'approved', 5, NULL, NULL, NULL, '2026-02-04 07:11:07', '2026-02-04 07:29:57'),
(5, 2, 'PCV-2026-02-00005', '2026-02-04', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Jeah Base Calumba', 'Patag, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"5000\"]', 'Jeah Base Calumba', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Jeah Base Calumba', 'Jeah Base Calumba', '2026-02-04', '', '', '', 'approved', 5, NULL, NULL, NULL, '2026-02-04 07:11:45', '2026-02-04 07:30:07'),
(6, 2, 'PCV-2026-02-00006', '2026-02-04', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Jeah Base Calumba', 'Patag, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"5000\"]', 'Jeah Base Calumba', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Jeah Base Calumba', 'Jeah Base Calumba', '2026-02-04', '', '', '', 'approved', 5, NULL, NULL, NULL, '2026-02-04 07:13:02', '2026-02-04 07:30:12'),
(7, 1, 'PCV-2026-02-00007', '2026-02-04', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Balubal, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"10000\"]', 'Peter Dave Galang Corpuz', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-04', '', '', '', 'approved', 5, NULL, NULL, NULL, '2026-02-04 07:16:40', '2026-02-04 07:30:16'),
(8, 2, 'PCV-2026-02-00008', '2026-02-04', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Jeah Base Calumba', 'Patag, CDO', '40-001-030-0010', '[\"Expenses\"]', '[\"12000\"]', 'Jeah Base Calumba', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Jeah Base Calumba', 'Jeah Base Calumba', '2026-02-04', '', '', '', 'approved', 5, NULL, 'okay', NULL, '2026-02-04 07:19:53', '2026-02-04 07:20:34'),
(9, 2, 'PCV-2026-00009', '2026-02-04', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Jeah Base Calumba', 'Patag, CDO', '40-001-030-0010', '[\"Needed\"]', '[\"3000\"]', 'Jeah Base Calumba', '', 'Juliana Kate dela Rama', '', '', 'Petty Cash Custodian', 'Jeah Base Calumba', 'Jeah Base Calumba', '2026-02-04', '', '', '', 'rejected', NULL, 5, NULL, 'Declined', '2026-02-04 07:30:52', '2026-02-04 07:31:30'),
(10, 1, 'PCV-2026-02-00010', '2026-02-04', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Balubal, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"2000\"]', 'Peter Dave Galang Corpuz', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-04', '', '', '', 'approved', 5, NULL, 'noted', NULL, '2026-02-04 07:32:20', '2026-02-04 07:32:51'),
(11, 1, 'PCV-2026-00010', '2026-02-04', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Balubal, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"1000\"]', 'Peter Dave Galang Corpuz', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-04', '', '', '', 'approved', 5, NULL, NULL, NULL, '2026-02-04 07:40:05', '2026-02-04 07:41:22'),
(12, 2, 'PENDING-2026-00012', '2026-02-04', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Jeah Base Calumba', 'Patag, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"10000\"]', 'Jeah Base Calumba', '', 'Juliana Kate dela Rama', '', '', 'Petty Cash Custodian', 'Jeah Base Calumba', 'Jeah Base Calumba', '2026-02-04', '', '', '', 'rejected', NULL, 5, NULL, 'no', '2026-02-04 07:40:39', '2026-02-04 07:41:08'),
(13, 1, 'PCV-2026-00011', '2026-02-09', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Kauswagan Cagayan de Oro City', '40-001-030-0010', '[\"Lorem Ipsum\"]', '[\"Lorem\"]', 'Peter Dave Galang Corpuz', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-09', '', '', '', 'approved', 5, NULL, NULL, NULL, '2026-02-09 01:03:07', '2026-02-09 01:24:23'),
(14, 1, 'PCV-2026-00012', '2026-02-09', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Bugo, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"12000\"]', 'Peter Dave Galang Corpuz', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-09', '', '', '', 'approved', 5, NULL, NULL, NULL, '2026-02-09 01:23:11', '2026-02-09 01:24:30'),
(15, 1, 'PCV-2026-00013', '2026-02-09', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Bugo, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"10000\"]', 'Peter Dave Galang Corpuz', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-09', '', '', '', 'approved', 5, NULL, NULL, NULL, '2026-02-09 01:32:32', '2026-02-09 01:32:57'),
(16, 1, '0010-2026-02-0014', '2026-02-09', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Bugo, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"7000\"]', 'Peter Dave Galang Corpuz', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-09', '', '', '', 'approved', 5, NULL, 'okay', NULL, '2026-02-09 01:40:53', '2026-02-09 01:41:31'),
(17, 1, 'PENDING-2026-00017', '2026-02-09', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Bugo, CDO', '40-001-030-0010', '[\"Needed\"]', '[\"12000\"]', 'Peter Dave Galang Corpuz', '', 'Juliana Kate dela Rama', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-09', '', '', '', 'rejected', NULL, 5, NULL, 'Declined', '2026-02-09 01:47:13', '2026-02-09 01:53:19'),
(18, 1, 'PCV-0010-2026-02-0015', '2026-02-09', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Bugo, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"7000\"]', 'Peter Dave Galang Corpuz', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-09', '', '', '', 'approved', 5, NULL, 'sigeh', NULL, '2026-02-09 01:47:40', '2026-02-09 01:54:06'),
(19, 1, 'PENDING-2026-00019', '2026-02-09', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Bugo, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"12000\"]', 'Peter Dave Galang Corpuz', '', 'Juliana Kate dela Rama', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-09', '', '', '', 'rejected', NULL, 5, NULL, 'no, not valid reason', '2026-02-09 02:16:00', '2026-02-09 02:18:36'),
(20, 1, 'PCV-0010-2026-02-0016', '2026-02-09', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Bugo, CDO', '40-001-030-0010', '[\"Needed\"]', '[\"2000\"]', 'Peter Dave Galang Corpuz', '', 'Alanisah Macagaan', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-09', '2000', '1800', '200.00', 'liquidated', 5, NULL, 'okay', NULL, '2026-02-09 02:19:56', '2026-02-09 03:16:21'),
(21, 1, 'PENDING-2026-00021', '2026-02-09', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Bugo, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"10000\"]', 'Peter Dave Galang Corpuz', '', 'Juliana Kate dela Rama', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-09', '', '', '', 'rejected', NULL, 5, NULL, 'yahay kayka', '2026-02-09 03:57:48', '2026-02-09 03:59:24'),
(22, 2, 'PCV-0010-2026-02-0023', '2026-02-09', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Jeah Base Ferarris Calumba', 'Bugo, CDO', '40-001-030-0010', '[\"Emergency\"]', '[\"4000\"]', 'Jeah Base Ferarris Calumba', '', 'Juliana Kate dela Rama', '', '', 'Petty Cash Custodian', 'Jeah Base Ferarris Calumba', 'Jeah Base Ferarris Calumba', '2026-02-09', '4000', '2430', '1570.00', 'liquidated', 5, NULL, NULL, NULL, '2026-02-09 04:07:30', '2026-02-09 04:09:50'),
(23, 1, 'PCV-0010-2026-02-0032', '2026-02-13', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Kauswagan CDO', '40-001-030-0010', '[\"For gas\"]', '[\"1000\"]', 'Peter Dave Galang Corpuz', '', 'Carl Labitad', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-12', '', '', '', 'approved', 8, NULL, NULL, NULL, '2026-02-09 07:13:42', '2026-02-10 08:12:47'),
(24, 1, 'PCV-0010-2026-02-0025', '2026-02-09', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Patag CDO', '40-001-030-0010', '[\"for Food\"]', '[\"500\"]', 'Peter Dave Galang Corpuz', '', 'Kate dela Rama', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-09', '500', '520', '-20.00', 'liquidated', 5, NULL, 'Lorem Ipsum', NULL, '2026-02-09 07:17:59', '2026-02-09 07:24:22'),
(25, 3, 'PCV-0010-2026-02-0031', '2026-02-10', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'employee employee', 'Kauswagan', '40-001-030-0010', '[\"Lore Ipso\"]', '[\"900\"]', 'employee employee', '', 'Kate dela Rama', '', '', 'Petty Cash Custodian', 'employee employee', 'employee employee', '2026-02-10', '900', '900', '0.00', 'liquidated', 8, NULL, NULL, NULL, '2026-02-10 07:08:34', '2026-02-11 00:46:43'),
(26, 3, 'PCV-0010-2026-02-0030', '2026-02-10', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'employee employee', 'Patag CDO', '40-001-030-0010', '[\"Ipsom Doe\"]', '[\"800\"]', 'employee employee', '', 'Peter Dave', '', '', 'Petty Cash Custodian', 'employee employee', 'employee employee', '2026-02-10', '800', '700', '100.00', 'liquidated', 8, NULL, NULL, NULL, '2026-02-10 07:10:34', '2026-02-11 00:47:12'),
(27, 3, 'PCV-0010-2026-02-0028', '2026-02-10', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'employee employee', 'Bugo CDO', '40-001-030-0010', '[\"Gas allowance\"]', '[\"10000\"]', 'employee employee', '', 'Peter Doe', '', '', 'Petty Cash Custodian', 'employee employee', 'employee employee', '2026-02-10', '10000', '2500', '7500.00', 'liquidated', 8, NULL, NULL, NULL, '2026-02-10 07:12:48', '2026-02-10 07:38:06'),
(28, 1, 'PCV-0010-2026-02-0029', '2026-02-10', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'CDO', '40-001-030-0010', '[\"initial d\"]', '[\"8900\"]', 'Peter Dave Galang Corpuz', '', 'Zyle Andre', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-10', '8900', '5900', '3000.00', 'liquidated', 8, NULL, NULL, NULL, '2026-02-10 07:49:03', '2026-02-10 08:14:54'),
(29, 1, 'PCV-0010-2026-02-0033', '2026-02-10', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'Tablon', '40-001-030-0010', '[\"Swimming\"]', '[\"9000\"]', 'Peter Dave Galang Corpuz', '', 'Kate', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-10', '9000', '9000', '0.00', 'liquidated', 8, NULL, NULL, NULL, '2026-02-10 08:17:50', '2026-02-10 08:31:54'),
(30, 1, 'PENDING-2026-00030', '2026-02-10', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'puerto', '40-001-030-0010', '[\"For valentines\"]', '[\"900\"]', 'Peter Dave Galang Corpuz', '', 'reck', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-10', '', '', '', 'rejected', NULL, 8, NULL, 'Dili ako imong ka date ana na adlaw', '2026-02-10 08:19:29', '2026-02-10 08:19:49'),
(31, 1, 'PCV-0010-2026-02-0034', '2026-02-10', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Peter Dave Galang Corpuz', 'cogon', '40-001-030-0010', '[\"para sa pandesal\"]', '[\"500\"]', 'Peter Dave Galang Corpuz', '', 'Yana', '', '', 'Petty Cash Custodian', 'Peter Dave Galang Corpuz', 'Peter Dave Galang Corpuz', '2026-02-10', '', '', '', 'approved', 8, NULL, NULL, NULL, '2026-02-10 08:35:25', '2026-02-10 08:35:55'),
(32, 3, 'PCV-0010-2026-02-0035', '2026-02-21', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'employee employee', 'KAUSWAGAN CDO', '40-001-030-0010', '[\"GAS MONEY\"]', '[\"1999\"]', 'employee employee', '', 'PETER CORPUZ', '', '', 'Petty Cash Custodian', 'employee employee', 'employee employee', '2026-02-21', '', '', '', 'approved', 8, NULL, NULL, NULL, '2026-02-21 15:07:50', '2026-02-21 15:22:03');

-- --------------------------------------------------------

--
-- Table structure for table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `designations`
--

CREATE TABLE `designations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `designations`
--

INSERT INTO `designations` (`id`, `name`, `description`, `created_at`, `updated_at`) VALUES
(1, 'Assistant Aide', NULL, '2026-02-10 06:09:46', '2026-02-10 06:09:46'),
(2, 'Accountant III', NULL, '2026-02-10 06:10:02', '2026-02-10 06:25:52'),
(3, 'Regional Director', NULL, '2026-02-10 06:11:45', '2026-02-10 06:11:45'),
(4, 'BAC Chairperson', NULL, '2026-02-10 06:21:53', '2026-02-10 06:21:53');

-- --------------------------------------------------------

--
-- Table structure for table `divisions`
--

CREATE TABLE `divisions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `code` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `divisions`
--

INSERT INTO `divisions` (`id`, `name`, `code`, `description`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Witness Protection Division', 'WPD', 'Handles witness protection programs and safety protocols', 1, '2026-02-12 01:52:15', '2026-02-12 01:52:15'),
(2, 'Finance and Administrative Division', 'FAD', 'Manages financial operations and administrative functions', 1, '2026-02-12 01:52:15', '2026-02-12 01:52:15'),
(3, 'Human Resources Management Division', 'HRMO', 'Oversees human resources, recruitment, and employee relations', 1, '2026-02-12 01:52:15', '2026-02-12 01:54:04'),
(4, 'Records Management Division', 'RMO', 'Maintains and manages organizational records and archives', 1, '2026-02-12 01:52:15', '2026-02-12 01:54:56'),
(5, 'Budget Division', 'BO', 'Handles budget planning, allocation, and monitoring', 1, '2026-02-12 01:52:15', '2026-02-12 01:53:49'),
(6, 'Accounting Division', 'AO', 'Manages accounting and financial reporting', 1, '2026-02-12 01:52:15', '2026-02-12 01:53:40'),
(7, 'Procurement Division', 'PO', 'Handles procurement and supply chain management', 1, '2026-02-12 01:52:15', '2026-02-12 01:54:46');

-- --------------------------------------------------------

--
-- Table structure for table `employees`
--

CREATE TABLE `employees` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `first_name` varchar(255) NOT NULL,
  `middle_name` varchar(255) DEFAULT NULL,
  `last_name` varchar(255) NOT NULL,
  `dob` date NOT NULL,
  `place_of_birth` varchar(255) DEFAULT NULL,
  `contact` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `designation_id` bigint(20) UNSIGNED DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `profile_image` varchar(255) DEFAULT NULL,
  `is_online` tinyint(1) NOT NULL DEFAULT 0,
  `last_activity` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `employees`
--

INSERT INTO `employees` (`id`, `first_name`, `middle_name`, `last_name`, `dob`, `place_of_birth`, `contact`, `email`, `designation_id`, `password`, `profile_image`, `is_online`, `last_activity`, `created_at`, `updated_at`) VALUES
(1, 'Peter Dave', 'Galang', 'Corpuz', '1990-05-15', 'Manila, Philippines', '09171234567', 'peter@gmail.com', 1, '$2y$12$ia4/P2XFQ9P1/RqTJ3.8EuuJtGRDN01gRI7gyFB5Emd.aLhI38Jbu', NULL, 1, '2026-02-23 07:11:10', '2026-02-01 22:02:24', '2026-02-01 22:02:24'),
(2, 'Jeah Base', 'Ferarris', 'Calumba', '1995-01-04', 'Patag, CDO', '09123456789', 'jeah@gmail.com', 1, '$2y$12$lSwdAIYwjLg9kA8dtRkezOt/UUSP2xh8wEYSihD4ijuv/kMZn3fMu', NULL, 0, '2026-02-10 01:36:51', '2026-02-03 01:53:50', '2026-02-03 01:53:50'),
(3, 'employee', 'employee', 'employee', '2001-04-24', 'Balingasag', '09876543211', 'employee@sample.com', 1, '$2y$12$P1zUZh.b8xnE4oynPsJvn.f.3Mu49g8/G3wlr5nZ/10gKyghOl1Wy', NULL, 0, '2026-02-23 01:29:05', '2026-02-10 00:51:33', '2026-02-10 00:51:33');

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `heads`
--

CREATE TABLE `heads` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `first_name` varchar(255) NOT NULL,
  `last_name` varchar(255) NOT NULL,
  `department` enum('Human Resources','Records','Budget','Accounting','Supplies','Procurement') NOT NULL,
  `designation_id` bigint(20) UNSIGNED DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `profile_image` varchar(255) DEFAULT NULL,
  `is_online` tinyint(1) NOT NULL DEFAULT 0,
  `last_activity` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `heads`
--

INSERT INTO `heads` (`id`, `first_name`, `last_name`, `department`, `designation_id`, `email`, `password`, `profile_image`, `is_online`, `last_activity`, `created_at`, `updated_at`) VALUES
(1, 'Jermelyn', 'Dacula', 'Human Resources', NULL, 'jermelyn@gmail.com', '$2y$12$7/ii4SWb2ZzqoUqaYET8s.bKtlCN0sqLI/tPVCCJQ/P7pV1eKGRGW', 'uploads/head_1770015327_69804a5f6022b.png', 1, '2026-02-23 06:53:27', '2026-02-01 22:02:24', '2026-02-01 22:02:24'),
(2, 'Nashimah', 'Guro', 'Records', NULL, 'nash@gmail.com', '$2y$12$NdvjqgcTd/Oq./3XUWIPHuXZSb7BX9crF17IAn58IIJ6mjytUPEJW', NULL, 0, '2026-02-04 06:45:18', '2026-02-02 08:54:00', NULL),
(3, 'Pardise', 'Mimbantas', 'Procurement', NULL, 'pardise@gmail.com', '$2y$12$t3dubDz9JS3FFigHnEPW8uqjJlNSi/klPzPqi2KKPI13giumLP4x2', NULL, 0, '2026-02-10 03:27:00', '2026-02-03 06:40:12', NULL),
(4, 'Accounting', 'Accounting', 'Accounting', 2, 'accounting@gmail.com', '$2y$12$jTnjJKroQMe423yfMkm4Z.oMJIJarbm7AenRzyka.euz.hbH9t7TG', 'uploads/head_1770173194_6982b30a9b26e.png', 1, '2026-02-09 07:36:43', '2026-02-04 02:23:19', NULL),
(5, 'Alanisah', 'Macagaan', 'Budget', NULL, 'alanisah@gmail.com', '$2y$12$TD4CIpHfHmUIKkPZmB91ke7ktdGm.XVNIt3BQK9UyUPSxrHu4/K7C', NULL, 0, '2026-02-10 02:56:40', '2026-02-04 02:27:00', NULL),
(6, 'Nel', 'Marie', 'Supplies', NULL, 'nel@gmail.com', '$2y$12$v5nuuAHMTykCYD1WdQpzGuDLWolBTmAA704TJ2DVdUwOSY9fEqX9.', NULL, 0, '2026-02-04 02:50:19', '2026-02-04 02:27:34', NULL),
(7, 'supplies', 'supplies', 'Supplies', NULL, 'supplies@gmail.com', '$2y$12$KZLCYvxTW5lwFy/GnuffC.9plWhRfwtEBAFQd5zV7S7gusC7wWtOa', NULL, 0, '2026-02-23 03:05:43', '2026-02-10 00:48:36', NULL),
(8, 'budget', 'budget', 'Budget', NULL, 'budget@gmail.com', '$2y$12$ZioIwxcHBofR6anXSwwa/us6PRGUKz9f96E/3LFwsF0tyg4Smxx8S', NULL, 1, '2026-02-21 15:11:03', '2026-02-10 00:55:33', NULL),
(9, 'procurement', 'pr', 'Procurement', NULL, 'pr@sample.com', '$2y$12$3qGng1KdlHYdNKF8l3fbVO30BvrBTCoFm7m112nwDzZmspbPbED8u', NULL, 1, '2026-02-11 06:35:04', '2026-02-11 06:34:51', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` tinyint(3) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2026_01_27_084546_add_first_name_last_name_contact_to_users_table', 1),
(5, '2026_02_02_000001_create_heads_table', 1),
(6, '2026_02_02_000002_create_employees_table', 1),
(7, '2026_02_02_030216_create_admins_table', 1),
(8, '2026_02_02_050000_create_requests_table', 1),
(9, '2026_02_02_060000_create_audit_logs_table', 1),
(10, '2026_02_02_070000_add_online_status_to_users', 2),
(11, '2026_02_03_000000_add_hr_form_columns_to_requests', 3),
(12, '2026_02_02_163511_add_employee_details_to_employees_table', 4),
(13, '2026_02_02_165250_create_notifications_table', 5),
(14, '2026_02_03_120000_add_request_code_to_requests_table', 6),
(15, '2026_02_03_142508_create_procurement_requests_table', 7),
(16, '2026_02_03_150926_update_procurement_requests_table_structure', 8),
(17, '2026_02_03_150000_create_supplies_requests_table', 9),
(18, '2026_02_04_000000_create_budget_requests_table', 10),
(19, '2026_02_04_100000_create_accounting_documents_table', 11),
(20, '2026_02_04_120000_add_department_to_budget_requests_table', 12),
(21, '2026_02_10_000001_add_rejection_reason_to_procurement_requests', 12),
(22, '2026_02_10_113607_create_rfq_table', 13),
(23, '2026_02_10_000000_create_designations_table', 14),
(24, '2026_02_10_000001_add_designation_to_employees_table', 14),
(25, '2026_02_10_000002_add_designation_to_heads_table', 14),
(26, '2026_02_11_000001_add_signatory_ids_and_dates_to_supplies_requests_table', 15),
(27, '2026_02_12_000000_add_control_number_status_to_requests_table', 16),
(29, '2026_02_12_000000_create_divisions_table', 17),
(30, '2026_02_12_100000_add_rejection_reason_to_requests_table', 18),
(31, '2026_02_12_145615_create_offices_table', 19),
(32, '2026_02_18_000000_drop_e_signature_from_employees', 19);

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `recipient_role` varchar(255) NOT NULL,
  `recipient_id` bigint(20) UNSIGNED NOT NULL,
  `type` varchar(255) NOT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `related_request_id` bigint(20) UNSIGNED DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `recipient_role`, `recipient_id`, `type`, `title`, `message`, `related_request_id`, `is_read`, `created_at`, `updated_at`) VALUES
(1, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new Request request to your department', 5, 1, '2026-02-03 01:19:53', '2026-02-03 01:45:58'),
(2, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 6, 1, '2026-02-03 01:34:32', '2026-02-03 01:43:54'),
(3, 'employee', 1, 'request_approved', 'Request Approved', 'Your request has been approved.', 6, 1, '2026-02-03 01:46:13', '2026-02-03 01:47:26'),
(4, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 7, 1, '2026-02-03 01:48:25', '2026-02-03 01:48:52'),
(5, 'head', 1, 'request_submitted', 'New Request Submitted', 'Jeah Base Calumba submitted a new HR Request request to Human Resources', 8, 1, '2026-02-03 01:54:59', '2026-02-03 03:40:03'),
(6, 'employee', 1, 'request_approved', 'Request Approved', 'Your request has been approved.', 7, 1, '2026-02-03 03:36:59', '2026-02-03 08:22:12'),
(7, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 9, 1, '2026-02-03 03:38:28', '2026-02-03 03:39:54'),
(8, 'employee', 2, 'request_approved', 'Request Approved', 'Your request has been approved.', 8, 1, '2026-02-03 03:39:05', '2026-02-03 03:40:31'),
(9, 'employee', 1, 'request_approved', 'Request Approved', 'Your request has been approved.', 9, 1, '2026-02-03 03:39:14', '2026-02-03 08:22:15'),
(10, 'head', 1, 'request_submitted', 'New Request Submitted', 'Jeah Base Calumba submitted a new HR Request request to Human Resources', 10, 1, '2026-02-03 05:26:56', '2026-02-03 05:58:22'),
(11, 'employee', 2, 'request_approved', 'Request Approved', 'Your request has been approved.', 10, 1, '2026-02-03 05:27:39', '2026-02-03 05:29:20'),
(12, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 2, 1, '2026-02-03 06:53:12', '2026-02-03 07:00:12'),
(13, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 3, 1, '2026-02-03 07:01:50', '2026-02-03 07:02:46'),
(14, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 4, 1, '2026-02-03 07:19:57', '2026-02-03 07:24:04'),
(15, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 5, 1, '2026-02-03 08:10:20', '2026-02-03 08:11:29'),
(16, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 6, 1, '2026-02-03 08:14:42', '2026-02-03 08:36:32'),
(17, 'employee', 2, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-006) has been approved.', 6, 1, '2026-02-03 08:21:26', '2026-02-04 01:38:39'),
(18, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 11, 1, '2026-02-03 08:23:48', '2026-02-03 08:24:09'),
(19, 'employee', 1, 'request_approved', 'Request Approved', 'Your request has been approved.', 11, 1, '2026-02-03 08:24:20', '2026-02-04 01:14:35'),
(20, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 12, 1, '2026-02-03 08:34:16', '2026-02-03 08:35:40'),
(21, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 7, 1, '2026-02-03 08:35:06', '2026-02-04 01:30:02'),
(22, 'employee', 1, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0003) has been approved.', 12, 1, '2026-02-03 08:35:56', '2026-02-04 01:13:17'),
(23, 'employee', 1, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-007) has been approved.', 7, 1, '2026-02-03 08:36:47', '2026-02-04 03:58:18'),
(24, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 13, 1, '2026-02-04 01:15:40', '2026-02-04 01:29:17'),
(25, 'employee', 1, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0004) has been approved.', 13, 1, '2026-02-04 01:16:05', '2026-02-09 07:00:55'),
(26, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 14, 1, '2026-02-04 03:01:26', '2026-02-04 03:01:42'),
(27, 'employee', 1, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined.', 14, 1, '2026-02-04 03:01:46', '2026-02-04 05:20:01'),
(28, 'head', 1, 'request_submitted', 'New Request Submitted', 'Jeah Base Calumba submitted a new HR Request request to Human Resources', 15, 1, '2026-02-04 03:39:46', '2026-02-04 03:40:03'),
(29, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 16, 1, '2026-02-04 05:22:31', '2026-02-04 05:22:49'),
(30, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 8, 1, '2026-02-04 07:19:53', '2026-02-04 07:20:19'),
(31, 'employee', 2, 'budget_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-2026-02-00008', 8, 1, '2026-02-04 07:20:34', '2026-02-04 07:44:18'),
(32, 'employee', 1, 'budget_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-2026-02-00001', 1, 1, '2026-02-04 07:23:44', '2026-02-04 07:24:55'),
(33, 'employee', 2, 'budget_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-2026-02-00002', 2, 1, '2026-02-04 07:24:11', '2026-02-04 07:44:18'),
(34, 'employee', 2, 'budget_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-2026-02-00003', 3, 1, '2026-02-04 07:25:41', '2026-02-04 07:44:18'),
(35, 'employee', 2, 'budget_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-2026-02-00004', 4, 1, '2026-02-04 07:29:57', '2026-02-04 07:44:16'),
(36, 'employee', 2, 'budget_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-2026-02-00005', 5, 1, '2026-02-04 07:30:07', '2026-02-04 07:44:11'),
(37, 'employee', 2, 'budget_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-2026-02-00006', 6, 1, '2026-02-04 07:30:12', '2026-02-04 07:44:12'),
(38, 'employee', 1, 'budget_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-2026-02-00007', 7, 1, '2026-02-04 07:30:16', '2026-02-09 01:29:21'),
(39, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 9, 1, '2026-02-04 07:30:52', '2026-02-04 07:31:11'),
(40, 'employee', 2, 'budget_rejected', 'PCV Rejected', 'Your PCV (Petty Cash Voucher) request has been rejected. You may still fill out Section II. Reason: Declined', 9, 1, '2026-02-04 07:31:30', '2026-02-04 07:44:06'),
(41, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 10, 1, '2026-02-04 07:32:20', '2026-02-04 07:32:46'),
(42, 'employee', 1, 'budget_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-2026-02-00010', 10, 1, '2026-02-04 07:32:51', '2026-02-09 01:29:21'),
(43, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 11, 1, '2026-02-04 07:40:05', '2026-02-04 07:43:05'),
(44, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 12, 1, '2026-02-04 07:40:39', '2026-02-04 07:43:10'),
(45, 'employee', 2, 'budget_rejected', 'PCV Rejected', 'Your PCV (Petty Cash Voucher) request has been rejected. You may still fill out Section II. Reason: no', 12, 1, '2026-02-04 07:41:08', '2026-02-04 07:44:19'),
(46, 'employee', 1, 'budget_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-2026-00010', 11, 1, '2026-02-04 07:41:22', '2026-02-09 01:29:21'),
(47, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 13, 1, '2026-02-09 01:03:07', '2026-02-09 01:23:45'),
(48, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 14, 1, '2026-02-09 01:23:11', '2026-02-09 01:23:48'),
(49, 'employee', 1, 'budget_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-2026-00011', 13, 1, '2026-02-09 01:24:23', '2026-02-09 01:32:01'),
(50, 'employee', 1, 'budget_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-2026-00012', 14, 1, '2026-02-09 01:24:30', '2026-02-09 01:31:59'),
(51, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 15, 1, '2026-02-09 01:32:32', '2026-02-09 01:32:55'),
(52, 'employee', 1, 'budget_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-2026-00013', 15, 1, '2026-02-09 01:32:57', '2026-02-09 01:33:22'),
(53, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 16, 1, '2026-02-09 01:40:53', '2026-02-09 01:41:22'),
(54, 'employee', 1, 'budget_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: 0010-2026-02-0014', 16, 1, '2026-02-09 01:41:31', '2026-02-09 02:15:26'),
(55, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 17, 1, '2026-02-09 01:47:13', '2026-02-09 01:53:15'),
(56, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 18, 1, '2026-02-09 01:47:40', '2026-02-09 01:54:01'),
(57, 'employee', 1, 'budget_request_rejected', 'PCV Rejected', 'Your PCV (Petty Cash Voucher) request has been rejected. You may still fill out Section II. Reason: Declined', 17, 1, '2026-02-09 01:53:19', '2026-02-09 01:58:04'),
(58, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0015', 18, 1, '2026-02-09 01:54:06', '2026-02-09 05:26:09'),
(59, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 19, 1, '2026-02-09 02:16:00', '2026-02-09 02:18:17'),
(60, 'employee', 1, 'budget_request_rejected', 'PCV Rejected', 'Your PCV (Petty Cash Voucher) request has been rejected. You may still fill out Section II. Reason: no, not valid reason', 19, 1, '2026-02-09 02:18:36', '2026-02-09 02:19:06'),
(61, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 20, 1, '2026-02-09 02:19:56', '2026-02-09 02:58:55'),
(62, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0016', 20, 1, '2026-02-09 02:20:20', '2026-02-09 06:59:37'),
(63, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0016', 20, 1, '2026-02-09 03:16:22', '2026-02-09 03:31:23'),
(64, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 21, 1, '2026-02-09 03:57:48', '2026-02-09 04:06:38'),
(65, 'employee', 1, 'budget_request_rejected', 'PCV Rejected', 'Your PCV (Petty Cash Voucher) request has been rejected. You may still fill out Section II. Reason: yahay kayka', 21, 1, '2026-02-09 03:59:24', '2026-02-09 05:07:20'),
(66, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 22, 1, '2026-02-09 04:07:30', '2026-02-09 04:08:20'),
(67, 'employee', 2, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0023', 22, 1, '2026-02-09 04:08:23', '2026-02-09 04:09:22'),
(68, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0023', 22, 1, '2026-02-09 04:09:50', '2026-02-09 04:10:26'),
(69, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 17, 1, '2026-02-09 06:37:06', '2026-02-09 07:05:00'),
(70, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 18, 1, '2026-02-09 06:38:55', '2026-02-09 07:05:00'),
(71, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 19, 1, '2026-02-09 06:51:07', '2026-02-09 06:51:16'),
(72, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 20, 1, '2026-02-09 06:53:04', '2026-02-09 07:05:00'),
(73, 'employee', 1, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0005) has been approved.', 20, 1, '2026-02-09 06:54:00', '2026-02-09 07:00:19'),
(74, 'employee', 1, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined.', 19, 1, '2026-02-09 06:56:30', '2026-02-09 07:09:51'),
(75, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 23, 1, '2026-02-09 07:13:42', '2026-02-09 07:25:39'),
(76, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 21, 1, '2026-02-09 07:14:05', '2026-02-23 03:57:12'),
(77, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 22, 1, '2026-02-09 07:14:15', '2026-02-23 03:57:12'),
(78, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 23, 1, '2026-02-09 07:14:36', '2026-02-10 05:39:12'),
(79, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 24, 1, '2026-02-09 07:17:59', '2026-02-09 07:30:08'),
(80, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0025', 24, 1, '2026-02-09 07:18:31', '2026-02-09 07:22:33'),
(81, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0025', 24, 1, '2026-02-09 07:24:22', '2026-02-09 07:29:39'),
(82, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 8, 1, '2026-02-10 02:53:22', '2026-02-10 02:57:47'),
(83, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 9, 1, '2026-02-10 03:02:08', '2026-02-10 03:02:15'),
(84, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 10, 1, '2026-02-10 03:08:00', '2026-02-10 03:08:13'),
(85, 'employee', 2, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-008) has been approved.', 10, 1, '2026-02-10 03:09:30', '2026-02-10 03:11:16'),
(86, 'employee', 2, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-009) has been approved.', 9, 1, '2026-02-10 03:15:48', '2026-02-10 03:16:27'),
(87, 'employee', 2, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-010) has been approved.', 8, 1, '2026-02-10 03:15:54', '2026-02-10 03:32:38'),
(88, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 11, 1, '2026-02-10 03:17:59', '2026-02-10 03:18:08'),
(89, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 11, 0, '2026-02-10 03:17:59', '2026-02-10 03:17:59'),
(90, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 11, 1, '2026-02-10 03:17:59', '2026-02-10 03:18:52'),
(91, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 12, 1, '2026-02-10 03:26:31', '2026-02-10 03:31:11'),
(92, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 12, 0, '2026-02-10 03:26:31', '2026-02-10 03:26:31'),
(93, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 12, 1, '2026-02-10 03:26:31', '2026-02-10 03:26:40'),
(94, 'employee', 2, 'procurement_request_rejected', 'Procurement Request Rejected', 'Your procurement request has been rejected. Reason: not valid', 12, 1, '2026-02-10 03:29:55', '2026-02-10 05:15:03'),
(95, 'employee', 2, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-011) has been approved.', 11, 1, '2026-02-10 03:31:16', '2026-02-10 05:22:44'),
(96, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 24, 1, '2026-02-10 07:01:44', '2026-02-23 03:57:12'),
(97, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 25, 1, '2026-02-10 07:05:39', '2026-02-23 03:57:12'),
(98, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 26, 1, '2026-02-10 07:06:31', '2026-02-23 03:57:12'),
(99, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 27, 1, '2026-02-10 07:07:58', '2026-02-23 03:57:12'),
(100, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 25, 0, '2026-02-10 07:08:34', '2026-02-10 07:08:34'),
(101, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 25, 0, '2026-02-10 07:08:34', '2026-02-10 07:08:34'),
(102, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 26, 0, '2026-02-10 07:10:34', '2026-02-10 07:10:34'),
(103, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 26, 0, '2026-02-10 07:10:34', '2026-02-10 07:10:34'),
(104, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 27, 0, '2026-02-10 07:12:48', '2026-02-10 07:12:48'),
(105, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 27, 1, '2026-02-10 07:12:48', '2026-02-10 07:36:20'),
(106, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 28, 1, '2026-02-10 07:13:09', '2026-02-23 03:57:12'),
(107, 'employee', 3, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0028', 27, 1, '2026-02-10 07:36:28', '2026-02-10 07:37:31'),
(108, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0028', 27, 0, '2026-02-10 07:38:07', '2026-02-10 07:38:07'),
(109, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0028', 27, 0, '2026-02-10 07:38:07', '2026-02-10 07:38:07'),
(110, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 28, 0, '2026-02-10 07:49:03', '2026-02-10 07:49:03'),
(111, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 28, 0, '2026-02-10 07:49:03', '2026-02-10 07:49:03'),
(112, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0029', 28, 1, '2026-02-10 07:49:12', '2026-02-10 08:13:22'),
(113, 'employee', 3, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0030', 26, 1, '2026-02-10 08:10:25', '2026-02-11 00:46:49'),
(114, 'employee', 3, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0031', 25, 1, '2026-02-10 08:12:42', '2026-02-11 00:46:26'),
(115, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0032', 23, 1, '2026-02-10 08:12:47', '2026-02-10 08:13:02'),
(116, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0029', 28, 0, '2026-02-10 08:14:54', '2026-02-10 08:14:54'),
(117, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0029', 28, 0, '2026-02-10 08:14:54', '2026-02-10 08:14:54'),
(118, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 29, 0, '2026-02-10 08:17:50', '2026-02-10 08:17:50'),
(119, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 29, 0, '2026-02-10 08:17:50', '2026-02-10 08:17:50'),
(120, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0033', 29, 1, '2026-02-10 08:18:58', '2026-02-10 08:34:41'),
(121, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 30, 0, '2026-02-10 08:19:29', '2026-02-10 08:19:29'),
(122, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 30, 0, '2026-02-10 08:19:29', '2026-02-10 08:19:29'),
(123, 'employee', 1, 'budget_request_rejected', 'PCV Rejected', 'Your PCV (Petty Cash Voucher) request has been rejected. You may still fill out Section II. Reason: Dili ako imong ka date ana na adlaw', 30, 1, '2026-02-10 08:19:49', '2026-02-10 08:20:01'),
(124, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0033', 29, 0, '2026-02-10 08:31:54', '2026-02-10 08:31:54'),
(125, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0033', 29, 0, '2026-02-10 08:31:54', '2026-02-10 08:31:54'),
(126, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 31, 0, '2026-02-10 08:35:25', '2026-02-10 08:35:25'),
(127, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 31, 1, '2026-02-10 08:35:25', '2026-02-10 08:35:43'),
(128, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0034', 31, 1, '2026-02-10 08:35:55', '2026-02-10 08:35:59'),
(129, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0031', 25, 0, '2026-02-11 00:46:43', '2026-02-11 00:46:43'),
(130, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0031', 25, 0, '2026-02-11 00:46:43', '2026-02-11 00:46:43'),
(131, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0030', 26, 0, '2026-02-11 00:47:12', '2026-02-11 00:47:12'),
(132, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0030', 26, 1, '2026-02-11 00:47:12', '2026-02-12 08:25:50'),
(133, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 29, 1, '2026-02-11 00:48:35', '2026-02-23 03:57:12'),
(134, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 30, 1, '2026-02-11 00:48:54', '2026-02-23 03:57:12'),
(135, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 13, 0, '2026-02-11 06:36:25', '2026-02-11 06:36:25'),
(136, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 13, 1, '2026-02-11 06:36:25', '2026-02-11 06:37:59'),
(137, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 13, 0, '2026-02-11 06:36:25', '2026-02-11 06:36:25'),
(138, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 13, 1, '2026-02-11 06:36:25', '2026-02-23 03:06:51'),
(139, 'employee', 3, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-012) has been approved.', 13, 1, '2026-02-11 06:36:40', '2026-02-11 07:09:56'),
(140, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 14, 0, '2026-02-11 07:20:04', '2026-02-11 07:20:04'),
(141, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 14, 0, '2026-02-11 07:20:04', '2026-02-11 07:20:04'),
(142, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 14, 0, '2026-02-11 07:20:04', '2026-02-11 07:20:04'),
(143, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 14, 1, '2026-02-11 07:20:04', '2026-02-23 03:06:49'),
(144, 'employee', 3, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-013) has been approved.', 14, 1, '2026-02-11 07:20:14', '2026-02-11 07:20:22'),
(145, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-02-007)', 7, 0, '2026-02-11 08:16:52', '2026-02-11 08:16:52'),
(146, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-02-007)', 7, 0, '2026-02-11 08:16:52', '2026-02-11 08:16:52'),
(147, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-02-007)', 7, 1, '2026-02-11 08:16:52', '2026-02-23 03:06:52'),
(148, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-02-007)', 7, 1, '2026-02-11 08:16:52', '2026-02-11 08:19:27'),
(149, 'employee', 3, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined.', 30, 0, '2026-02-12 00:55:11', '2026-02-12 00:55:11'),
(150, 'employee', 3, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined.', 29, 0, '2026-02-12 00:59:58', '2026-02-12 00:59:58'),
(151, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0006) has been approved.', 28, 0, '2026-02-12 01:06:24', '2026-02-12 01:06:24'),
(152, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0007) has been approved.', 27, 0, '2026-02-12 01:06:34', '2026-02-12 01:06:34'),
(153, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0008) has been approved.', 26, 0, '2026-02-12 01:06:54', '2026-02-12 01:06:54'),
(154, 'employee', 3, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined. Reason: Already submited...', 25, 1, '2026-02-12 02:49:06', '2026-02-12 03:52:12'),
(155, 'employee', 3, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined. Reason: duplicate ted...', 24, 1, '2026-02-12 02:55:33', '2026-02-12 03:52:23'),
(156, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 31, 1, '2026-02-12 05:33:34', '2026-02-12 05:34:14'),
(157, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 32, 1, '2026-02-12 07:07:11', '2026-02-12 07:08:07'),
(158, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0009) has been approved.', 32, 1, '2026-02-12 07:08:25', '2026-02-12 07:09:55'),
(159, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 33, 1, '2026-02-12 07:26:13', '2026-02-23 03:57:12'),
(160, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0010) has been approved.', 33, 0, '2026-02-12 07:31:30', '2026-02-12 07:31:30'),
(161, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 34, 1, '2026-02-12 07:38:01', '2026-02-23 03:57:12'),
(162, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0011) has been approved.', 34, 1, '2026-02-12 07:38:38', '2026-02-21 15:03:24'),
(163, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 35, 1, '2026-02-12 08:23:41', '2026-02-23 03:57:12'),
(164, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 32, 0, '2026-02-21 15:07:50', '2026-02-21 15:07:50'),
(165, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 32, 1, '2026-02-21 15:07:50', '2026-02-21 15:22:01'),
(166, 'employee', 3, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0035', 32, 0, '2026-02-21 15:22:03', '2026-02-21 15:22:03'),
(167, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 36, 1, '2026-02-23 03:35:30', '2026-02-23 03:57:12'),
(168, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 37, 1, '2026-02-23 03:35:36', '2026-02-23 03:57:12'),
(169, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 38, 1, '2026-02-23 03:35:37', '2026-02-23 03:57:12'),
(170, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 39, 1, '2026-02-23 03:35:39', '2026-02-23 03:57:12'),
(171, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 40, 1, '2026-02-23 03:44:08', '2026-02-23 03:57:12'),
(172, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 41, 1, '2026-02-23 03:44:13', '2026-02-23 03:57:12'),
(173, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 42, 1, '2026-02-23 03:47:33', '2026-02-23 03:57:12'),
(174, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 43, 1, '2026-02-23 03:47:54', '2026-02-23 03:57:12'),
(175, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 44, 1, '2026-02-23 03:48:06', '2026-02-23 03:57:12'),
(176, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 45, 1, '2026-02-23 03:48:11', '2026-02-23 03:57:12'),
(177, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 46, 1, '2026-02-23 03:51:57', '2026-02-23 03:57:12'),
(178, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 47, 1, '2026-02-23 03:53:20', '2026-02-23 03:57:12'),
(179, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 48, 1, '2026-02-23 03:54:32', '2026-02-23 03:57:12'),
(180, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 49, 1, '2026-02-23 03:54:33', '2026-02-23 03:57:12'),
(181, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 50, 1, '2026-02-23 03:54:33', '2026-02-23 03:57:12'),
(182, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 51, 1, '2026-02-23 03:54:34', '2026-02-23 03:57:12'),
(183, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 52, 1, '2026-02-23 03:54:34', '2026-02-23 03:57:12'),
(184, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 53, 1, '2026-02-23 03:54:34', '2026-02-23 03:57:12'),
(185, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 54, 1, '2026-02-23 03:54:50', '2026-02-23 03:57:12'),
(186, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 55, 1, '2026-02-23 03:56:25', '2026-02-23 03:58:38'),
(187, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 56, 1, '2026-02-23 03:59:39', '2026-02-23 08:03:36'),
(188, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 57, 1, '2026-02-23 04:02:23', '2026-02-23 08:03:36'),
(189, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 58, 1, '2026-02-23 04:34:39', '2026-02-23 08:03:36'),
(190, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 59, 1, '2026-02-23 04:35:49', '2026-02-23 08:03:36'),
(191, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 60, 1, '2026-02-23 04:36:55', '2026-02-23 08:03:36'),
(192, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 61, 1, '2026-02-23 04:39:48', '2026-02-23 08:03:36'),
(193, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 1, 1, '2026-02-23 06:55:22', '2026-02-23 08:03:36'),
(194, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 2, 1, '2026-02-23 06:55:29', '2026-02-23 08:03:36'),
(195, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 3, 1, '2026-02-23 06:58:22', '2026-02-23 08:03:36'),
(196, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 4, 1, '2026-02-23 06:59:00', '2026-02-23 08:03:36'),
(197, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 5, 1, '2026-02-23 07:15:46', '2026-02-23 08:03:36'),
(198, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 6, 1, '2026-02-23 07:17:12', '2026-02-23 08:03:36'),
(199, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 7, 1, '2026-02-23 07:19:44', '2026-02-23 08:03:36'),
(200, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 8, 1, '2026-02-23 07:19:49', '2026-02-23 08:03:36'),
(201, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 9, 1, '2026-02-23 07:19:54', '2026-02-23 08:03:36'),
(202, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 10, 1, '2026-02-23 07:22:01', '2026-02-23 08:03:36'),
(203, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 11, 1, '2026-02-23 07:22:05', '2026-02-23 08:03:36'),
(204, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 12, 1, '2026-02-23 07:22:18', '2026-02-23 08:03:36'),
(205, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 13, 1, '2026-02-23 07:30:12', '2026-02-23 08:03:36'),
(206, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 14, 1, '2026-02-23 07:34:36', '2026-02-23 08:03:36'),
(207, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 14, 1, '2026-02-23 07:34:36', '2026-02-23 08:02:07'),
(208, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 15, 1, '2026-02-23 07:42:16', '2026-02-23 08:03:36'),
(209, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 15, 1, '2026-02-23 07:42:16', '2026-02-23 08:02:07'),
(210, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 16, 1, '2026-02-23 07:42:20', '2026-02-23 08:03:36'),
(211, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 16, 1, '2026-02-23 07:42:20', '2026-02-23 08:02:07'),
(212, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 17, 1, '2026-02-23 07:42:34', '2026-02-23 08:03:36'),
(213, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 17, 1, '2026-02-23 07:42:34', '2026-02-23 08:02:07'),
(214, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 18, 1, '2026-02-23 07:42:45', '2026-02-23 08:03:36'),
(215, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 18, 1, '2026-02-23 07:42:45', '2026-02-23 08:02:07'),
(216, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 19, 1, '2026-02-23 07:42:51', '2026-02-23 08:03:36'),
(217, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 19, 1, '2026-02-23 07:42:51', '2026-02-23 08:02:07'),
(218, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 20, 1, '2026-02-23 07:45:05', '2026-02-23 08:03:36'),
(219, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 20, 1, '2026-02-23 07:45:05', '2026-02-23 08:02:07'),
(220, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 21, 1, '2026-02-23 07:45:13', '2026-02-23 08:03:36'),
(221, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 21, 1, '2026-02-23 07:45:13', '2026-02-23 08:02:07'),
(222, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 22, 1, '2026-02-23 07:45:23', '2026-02-23 08:03:36'),
(223, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 22, 1, '2026-02-23 07:45:23', '2026-02-23 08:02:07'),
(224, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 23, 1, '2026-02-23 07:47:33', '2026-02-23 08:03:36'),
(225, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 23, 1, '2026-02-23 07:47:33', '2026-02-23 08:02:07'),
(226, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 24, 1, '2026-02-23 07:47:42', '2026-02-23 08:03:36'),
(227, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 24, 1, '2026-02-23 07:47:42', '2026-02-23 08:02:07'),
(228, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 25, 1, '2026-02-23 07:49:32', '2026-02-23 08:03:36'),
(229, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 25, 1, '2026-02-23 07:49:32', '2026-02-23 08:02:07'),
(230, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 26, 1, '2026-02-23 08:01:48', '2026-02-23 08:03:36'),
(231, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 26, 1, '2026-02-23 08:01:48', '2026-02-23 08:02:07'),
(232, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 27, 1, '2026-02-23 08:02:16', '2026-02-23 08:03:36'),
(233, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 27, 1, '2026-02-23 08:02:16', '2026-02-23 08:03:53'),
(234, 'employee', 1, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0001) has been approved.', 27, 1, '2026-02-23 08:03:44', '2026-02-23 08:04:49'),
(235, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 1, 1, '2026-02-23 08:07:34', '2026-02-23 08:07:41'),
(236, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 1, 1, '2026-02-23 08:07:34', '2026-02-23 08:08:02'),
(237, 'employee', 1, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0001) has been approved.', 1, 1, '2026-02-23 08:07:43', '2026-02-23 08:07:53');

-- --------------------------------------------------------

--
-- Table structure for table `offices`
--

CREATE TABLE `offices` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `code` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `offices`
--

INSERT INTO `offices` (`id`, `name`, `code`, `description`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Witness Protection Division', 'WPD', 'Handles witness protection programs and safety protocols', 1, '2026-02-12 01:23:25', '2026-02-12 01:23:25'),
(2, 'Finance and Administrative Division', 'FAD', 'Manages financial operations and administrative functions', 1, '2026-02-12 01:23:25', '2026-02-12 01:23:25'),
(3, 'Human Resources Management Office', 'HRMO', 'Oversees human resources, recruitment, and employee relations', 1, '2026-02-12 01:23:25', '2026-02-12 01:23:25'),
(4, 'Records Management Office', 'RMO', 'Maintains and manages organizational records and archives', 1, '2026-02-12 01:23:25', '2026-02-12 01:23:25'),
(5, 'Budget Office', 'BO', 'Handles budget planning, allocation, and monitoring', 1, '2026-02-12 01:23:25', '2026-02-12 01:23:25'),
(6, 'Accounting Office', 'AO', 'Manages accounting and financial reporting', 1, '2026-02-12 01:23:25', '2026-02-12 01:23:25'),
(7, 'Procurement Office', 'PO', 'Handles procurement and supply chain management', 1, '2026-02-12 01:23:25', '2026-02-12 01:23:25'),
(8, 'Processing Division', 'PRO', 'Handles OEC processing', 1, '2026-02-12 01:26:27', '2026-02-12 01:26:27'),
(16, 'Welfare Reintegration and Service Division', 'WRSD', 'Processing of Livlihood and Balik Manggagawa Program', 1, '2026-02-12 07:00:46', '2026-02-12 07:00:46');

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `procurement_requests`
--

CREATE TABLE `procurement_requests` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `employee_id` bigint(20) UNSIGNED NOT NULL,
  `assigned_to` bigint(20) UNSIGNED DEFAULT NULL,
  `assigned_role` varchar(255) DEFAULT NULL,
  `title` varchar(255) NOT NULL DEFAULT 'Purchase Request',
  `form_type` varchar(255) NOT NULL DEFAULT 'Procurement',
  `description` text DEFAULT NULL,
  `form_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`form_data`)),
  `pr_number` varchar(255) DEFAULT NULL,
  `department` varchar(255) NOT NULL DEFAULT 'DMW-X',
  `section` varchar(255) NOT NULL DEFAULT 'FAD',
  `request_date` date DEFAULT NULL,
  `purpose` text DEFAULT NULL,
  `items` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`items`)),
  `requested_by` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`requested_by`)),
  `approved_by` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`approved_by`)),
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `rejection_reason` text DEFAULT NULL,
  `submitted_at` timestamp NULL DEFAULT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `approved_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `procurement_requests`
--

INSERT INTO `procurement_requests` (`id`, `employee_id`, `assigned_to`, `assigned_role`, `title`, `form_type`, `description`, `form_data`, `pr_number`, `department`, `section`, `request_date`, `purpose`, `items`, `requested_by`, `approved_by`, `status`, `rejection_reason`, `submitted_at`, `completed_at`, `approved_at`, `created_at`, `updated_at`) VALUES
(1, 2, NULL, NULL, 'Purchase Request', 'Procurement', NULL, NULL, 'R10-2026-02-004', 'DMW-X', 'FAD', '2025-11-20', 'For the DMW ROX Office securely destroy documents containing sensitive or confidential information, helping the office protect data privacy, prevent unauthorized access, and maintain proper records-disposal practices.', '[{\"stockNo\":\"1\",\"unit\":\"pcs\",\"description\":\"Supply and Delivery of Paper Shredder\",\"quantity\":\"4\",\"unitCost\":\"54000\",\"totalCost\":\"216000.00\"}]', '{\"signature\":null,\"printedName\":null,\"designation\":null}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, NULL, '2026-02-03 08:08:25', '2026-02-03 08:08:25', '2026-02-03 06:38:28', '2026-02-03 08:08:25'),
(2, 2, NULL, NULL, 'Purchase Request', 'Procurement', NULL, NULL, 'R10-2026-02-003', 'DMW-X', 'FAD', '2025-11-20', 'For the DMW ROX Office securely destroy documents containing sensitive or confidential information, helping the office protect data privacy, prevent unauthorized access, and maintain proper records-disposal practices.', '[{\"stockNo\":\"1\",\"unit\":\"pcs\",\"description\":\"Supply and Delivery of Paper Shredder\",\"quantity\":\"4\",\"unitCost\":\"54000\",\"totalCost\":\"216000.00\"}]', '{\"signature\":null,\"printedName\":null,\"designation\":null}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, NULL, '2026-02-03 08:08:20', '2026-02-03 08:08:20', '2026-02-03 06:53:12', '2026-02-03 08:08:20'),
(3, 2, NULL, NULL, 'Purchase Request', 'Procurement', NULL, NULL, 'R10-2026-02-002', 'DMW-X', 'FAD', '2025-11-20', 'For the DMW ROX Office securely destroy documents containing sensitive or confidential information, helping the office protect data privacy, prevent unauthorized access, and maintain proper records-disposal practices.', '[{\"stockNo\":\"1\",\"unit\":\"pcs\",\"description\":\"Supply and Delivery of Paper Shredder\",\"quantity\":\"4\",\"unitCost\":\"54000\",\"totalCost\":\"216000.00\"}]', '{\"signature\":null,\"printedName\":null,\"designation\":null}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, NULL, '2026-02-03 08:08:11', '2026-02-03 08:08:11', '2026-02-03 07:01:50', '2026-02-03 08:08:11'),
(4, 2, 3, 'head', 'Purchase Request', 'Procurement', 'For the DMW ROX Office securely destroy documents containing sensitive or confidential information, helping the office protect data privacy, prevent unauthorized access, and maintain proper records-disposal practices.', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2025-11-20\",\"purpose\":\"For the DMW ROX Office securely destroy documents containing sensitive or confidential information, helping the office protect data privacy, prevent unauthorized access, and maintain proper records-disposal practices.\",\"items\":[{\"stockNo\":\"1\",\"unit\":\"pcs\",\"description\":\"Supply and Delivery of Paper Shredder\",\"quantity\":\"4\",\"unitCost\":\"54000\",\"totalCost\":\"216000.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":null,\"designation\":null},\"approved_by\":{\"signature\":null,\"printedName\":null,\"designation\":null}}', 'R10-2026-02-001', 'DMW-X', 'FAD', NULL, 'For the DMW ROX Office securely destroy documents containing sensitive or confidential information, helping the office protect data privacy, prevent unauthorized access, and maintain proper records-disposal practices.', NULL, NULL, NULL, 'approved', NULL, '2026-02-03 07:19:57', '2026-02-03 08:06:08', '2026-02-03 08:06:08', '2026-02-03 07:19:57', '2026-02-03 08:06:08'),
(5, 2, 3, 'head', 'Purchase Request', 'PR', 'For the DMW ROX Office securely destroy documents containing sensitive or confidential information, helping the office protect data privacy, prevent unauthorized access, and maintain proper records-disposal practices.', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2025-11-25\",\"purpose\":\"For the DMW ROX Office securely destroy documents containing sensitive or confidential information, helping the office protect data privacy, prevent unauthorized access, and maintain proper records-disposal practices.\",\"items\":[{\"stockNo\":\"1\",\"unit\":\"pcs\",\"description\":\"Supply and Deliver of Paper Shredder\",\"quantity\":\"4\",\"unitCost\":\"540000\",\"totalCost\":\"2160000.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":null,\"designation\":null},\"approved_by\":{\"signature\":null,\"printedName\":null,\"designation\":null}}', 'R10-2026-02-005', 'DMW-X', 'FAD', NULL, 'For the DMW ROX Office securely destroy documents containing sensitive or confidential information, helping the office protect data privacy, prevent unauthorized access, and maintain proper records-disposal practices.', NULL, NULL, NULL, 'approved', NULL, '2026-02-03 08:10:20', '2026-02-03 08:11:20', '2026-02-03 08:11:20', '2026-02-03 08:10:20', '2026-02-03 08:11:20'),
(6, 2, 3, 'head', 'Purchase Request', 'PR', 'For the DMW ROX Office securely destroy documents containing sensitive or confidential information, helping the office protect data privacy, prevent unauthorized access, and maintain proper records-disposal practices.', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2025-11-25\",\"purpose\":\"For the DMW ROX Office securely destroy documents containing sensitive or confidential information, helping the office protect data privacy, prevent unauthorized access, and maintain proper records-disposal practices.\",\"items\":[{\"stockNo\":\"1\",\"unit\":\"pcs\",\"description\":\"Supply and Delivery of Paper Shredded\",\"quantity\":\"4\",\"unitCost\":\"540000\",\"totalCost\":\"2160000.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":null,\"designation\":null},\"approved_by\":{\"signature\":null,\"printedName\":null,\"designation\":null}}', 'R10-2026-02-006', 'DMW-X', 'FAD', NULL, 'For the DMW ROX Office securely destroy documents containing sensitive or confidential information, helping the office protect data privacy, prevent unauthorized access, and maintain proper records-disposal practices.', NULL, NULL, NULL, 'approved', NULL, '2026-02-03 08:14:42', '2026-02-03 08:21:26', '2026-02-03 08:21:26', '2026-02-03 08:14:42', '2026-02-03 08:21:26'),
(7, 1, 3, 'head', 'Purchase Request', 'PR', 'For the DMW ROX Office securely destroy documents containing sensitive or confidential information, helping the office protect data privacy, prevent unauthorized access, and maintain proper records-disposal practices.', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-02-03\",\"purpose\":\"For the DMW ROX Office securely destroy documents containing sensitive or confidential information, helping the office protect data privacy, prevent unauthorized access, and maintain proper records-disposal practices.\",\"items\":[{\"stockNo\":\"1\",\"unit\":\"pcs\",\"description\":\"Supply and Delivery of Paper Shredded\",\"quantity\":\"4\",\"unitCost\":\"54000\",\"totalCost\":\"216000.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":null,\"designation\":null},\"approved_by\":{\"signature\":null,\"printedName\":null,\"designation\":null}}', 'R10-2026-02-007', 'DMW-X', 'FAD', NULL, 'For the DMW ROX Office securely destroy documents containing sensitive or confidential information, helping the office protect data privacy, prevent unauthorized access, and maintain proper records-disposal practices.', NULL, NULL, NULL, 'approved', NULL, '2026-02-03 08:35:06', '2026-02-03 08:36:47', '2026-02-03 08:36:47', '2026-02-03 08:35:06', '2026-02-03 08:36:47'),
(8, 2, 3, 'head', 'Purchase Request', 'PR', 'for photocopy', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-02-10\",\"purpose\":\"for photocopy\",\"items\":[{\"stockNo\":null,\"unit\":null,\"description\":\"bondpaper\",\"quantity\":\"3\",\"unitCost\":\"250\",\"totalCost\":\"750.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Jeah Base Ferarris Calumba\",\"designation\":null},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-02-010', 'DMW-X', 'FAD', NULL, 'for photocopy', NULL, NULL, NULL, 'approved', NULL, '2026-02-10 02:53:22', '2026-02-10 03:15:54', '2026-02-10 03:15:54', '2026-02-10 02:53:22', '2026-02-10 03:15:54'),
(9, 2, 3, 'head', 'Purchase Request', 'PR', 'for photocopy', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-02-10\",\"purpose\":\"for photocopy\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":null,\"description\":\"bondpaper\",\"quantity\":\"3\",\"unitCost\":\"250\",\"totalCost\":\"750.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Jeah Base Ferarris Calumba\",\"designation\":null},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-02-009', 'DMW-X', 'FAD', NULL, 'for photocopy', NULL, NULL, NULL, 'approved', NULL, '2026-02-10 03:02:08', '2026-02-10 03:15:48', '2026-02-10 03:15:48', '2026-02-10 03:02:08', '2026-02-10 03:15:48'),
(10, 2, 3, 'head', 'Purchase Request', 'PR', 'for photocopy', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-02-10\",\"purpose\":\"for photocopy\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"ream\",\"description\":\"bondpaper\",\"quantity\":\"3\",\"unitCost\":\"250\",\"totalCost\":\"750.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Jeah Base Ferarris Calumba\",\"designation\":null},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-02-008', 'DMW-X', 'FAD', NULL, 'for photocopy', NULL, NULL, NULL, 'approved', NULL, '2026-02-10 03:08:00', '2026-02-10 03:09:30', '2026-02-10 03:09:30', '2026-02-10 03:08:00', '2026-02-10 03:09:30'),
(11, 2, 3, 'head', 'Purchase Request', 'PR', 'for the offices', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-02-10\",\"purpose\":\"for the offices\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"box\",\"description\":\"ballpen\",\"quantity\":\"3\",\"unitCost\":\"45\",\"totalCost\":\"135.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Jeah Base Ferarris Calumba\",\"designation\":null},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-02-011', 'DMW-X', 'FAD', NULL, 'for the offices', NULL, NULL, NULL, 'approved', NULL, '2026-02-10 03:17:59', '2026-02-10 03:31:16', '2026-02-10 03:31:16', '2026-02-10 03:17:59', '2026-02-10 03:31:16'),
(12, 2, 3, 'head', 'Purchase Request', 'PR', 'for the offices', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-02-10\",\"purpose\":\"for the offices\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"box\",\"description\":\"pencil\",\"quantity\":\"3\",\"unitCost\":\"59\",\"totalCost\":\"177.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Jeah Base Ferarris Calumba\",\"designation\":null},\"approved_by\":{\"signature\":null,\"printedName\":null,\"designation\":null}}', NULL, 'DMW-X', 'FAD', NULL, 'for the offices', NULL, NULL, NULL, 'rejected', 'not valid', '2026-02-10 03:26:31', '2026-02-10 03:29:55', NULL, '2026-02-10 03:26:31', '2026-02-10 03:29:55'),
(13, 3, 3, 'head', 'Purchase Request', 'PR', 'for paper binding', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-02-11\",\"purpose\":\"for paper binding\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"bundle\",\"description\":\"paper clips\",\"quantity\":\"1\",\"unitCost\":\"80\",\"totalCost\":\"80.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"employee employee\",\"designation\":null},\"approved_by\":{\"printedName\":\"procurement pr\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-02-012', 'DMW-X', 'FAD', NULL, 'for paper binding', NULL, NULL, NULL, 'approved', NULL, '2026-02-11 06:36:25', '2026-02-11 06:36:40', '2026-02-11 06:36:40', '2026-02-11 06:36:25', '2026-02-11 06:36:40'),
(14, 3, 3, 'head', 'Purchase Request', 'PR', 'for the new office room', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-02-11\",\"purpose\":\"for the new office room\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"set\",\"description\":\"office chair and table\",\"quantity\":\"1\",\"unitCost\":\"12000\",\"totalCost\":\"12000.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"employee employee\",\"designation\":null},\"approved_by\":{\"printedName\":\"procurement pr\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-02-013', 'DMW-X', 'FAD', NULL, 'for the new office room', NULL, NULL, NULL, 'approved', NULL, '2026-02-11 07:20:04', '2026-02-11 07:20:14', '2026-02-11 07:20:14', '2026-02-11 07:20:04', '2026-02-11 07:20:14');

-- --------------------------------------------------------

--
-- Table structure for table `requests`
--

CREATE TABLE `requests` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `employee_id` bigint(20) UNSIGNED NOT NULL,
  `assigned_to` bigint(20) UNSIGNED DEFAULT NULL,
  `assigned_role` varchar(255) DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `form_type` varchar(255) NOT NULL DEFAULT 'General',
  `request_code` varchar(255) DEFAULT NULL,
  `control_number_status` enum('pending','issued','rejected') NOT NULL DEFAULT 'pending',
  `department` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `form_data` longtext DEFAULT NULL,
  `status` enum('pending','approved','rejected','completed') NOT NULL DEFAULT 'pending',
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `completed_at` timestamp NULL DEFAULT NULL,
  `admin_notes` text DEFAULT NULL,
  `rejection_reason` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `requests`
--

INSERT INTO `requests` (`id`, `employee_id`, `assigned_to`, `assigned_role`, `title`, `form_type`, `request_code`, `control_number_status`, `department`, `description`, `form_data`, `status`, `submitted_at`, `completed_at`, `admin_notes`, `rejection_reason`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-02-0001', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-02-23\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":true,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":\"payslip for the month of nov-dec 2025\"},\"purpose\":\"supporting documents for my visa application\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Accounting Office\",\"signatureName\":\"Peter Dave Galang Corpuz\",\"contactNo\":\"09171234567\",\"firstName\":\"Peter Dave\",\"middleName\":\"Galang\",\"familyName\":\"Corpuz\",\"dateOfBirth\":\"1990-05-15\",\"placeOfBirth\":\"Manila, Philippines\",\"emailAddress\":\"peter@gmail.com\"}', 'approved', '2026-02-23 08:07:34', '2026-02-23 08:07:43', NULL, NULL, '2026-02-23 08:07:34', '2026-02-23 08:07:43');

-- --------------------------------------------------------

--
-- Table structure for table `rfq`
--

CREATE TABLE `rfq` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `procurement_request_id` bigint(20) UNSIGNED NOT NULL,
  `employee_id` bigint(20) UNSIGNED NOT NULL,
  `rfq_number` varchar(255) DEFAULT NULL,
  `form_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`form_data`)),
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `rejection_reason` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `rfq`
--

INSERT INTO `rfq` (`id`, `procurement_request_id`, `employee_id`, `rfq_number`, `form_data`, `status`, `rejection_reason`, `created_at`, `updated_at`) VALUES
(1, 13, 3, 'RFQ-2026-02-001', '{\"businessName\":\"National Bookstore\",\"date\":\"2026-02-11\",\"address\":\"Lim ket kai\",\"items\":[{\"seqNo\":\"1\",\"stockNo\":\"PR-2026-0001\",\"qty\":\"1\",\"unit\":\"bundle\",\"description\":\"paper clips\",\"unitCost\":\"80\",\"totalCost\":\"80.00\",\"prItemIndex\":0}],\"canvassedBy\":{\"loggedInUser\":\"employee employee\",\"additionalName\":null},\"communicatedBy\":{\"name\":\"Peter Dave\",\"position\":\"Assistant Aide\",\"date\":\"2026-02-11\",\"tinNo\":\"9000129\",\"phone\":\"09876543211\",\"email\":null},\"approver\":{\"name\":null,\"title\":null},\"requirements\":{\"vat\":true,\"businessPermit\":true,\"taxClearance\":false,\"philReg\":false},\"paymentTerms\":\"Cash and Card\"}', 'pending', NULL, '2026-02-11 06:58:28', '2026-02-11 06:58:28'),
(2, 13, 3, 'RFQ-2026-02-002', '{\"businessName\":\"National Bookstore\",\"date\":\"2026-02-11\",\"address\":\"Lim ket kai\",\"items\":[{\"seqNo\":\"1\",\"stockNo\":\"PR-2026-0001\",\"qty\":\"1\",\"unit\":\"bundle\",\"description\":\"paper clips\",\"unitCost\":\"80\",\"totalCost\":\"80.00\",\"prItemIndex\":0}],\"canvassedBy\":{\"loggedInUser\":\"employee employee\",\"additionalName\":null},\"communicatedBy\":{\"name\":\"Peter Dave\",\"position\":\"Assistant Aide\",\"date\":\"2026-02-11\",\"tinNo\":\"9000129\",\"phone\":\"09876543211\",\"email\":null},\"approver\":{\"name\":null,\"title\":null},\"requirements\":{\"vat\":true,\"businessPermit\":true,\"taxClearance\":false,\"philReg\":false},\"paymentTerms\":\"Cash and Card\"}', 'pending', NULL, '2026-02-11 06:58:30', '2026-02-11 06:58:30'),
(3, 13, 3, 'RFQ-2026-02-003', '{\"businessName\":\"National Bookstore\",\"date\":\"2026-02-11\",\"address\":\"Lim ket kai\",\"items\":[{\"seqNo\":\"1\",\"stockNo\":\"PR-2026-0001\",\"qty\":\"1\",\"unit\":\"bundle\",\"description\":\"paper clips\",\"unitCost\":\"80\",\"totalCost\":\"80.00\",\"prItemIndex\":0}],\"canvassedBy\":{\"loggedInUser\":\"employee employee\",\"additionalName\":null},\"communicatedBy\":{\"name\":\"Peter Dave\",\"position\":\"Assistant Aide\",\"date\":\"2026-02-11\",\"tinNo\":\"9000129\",\"phone\":\"09876543211\",\"email\":null},\"approver\":{\"name\":null,\"title\":null},\"requirements\":{\"vat\":true,\"businessPermit\":true,\"taxClearance\":false,\"philReg\":false},\"paymentTerms\":\"Cash and Card\"}', 'pending', NULL, '2026-02-11 06:58:30', '2026-02-11 06:58:30'),
(4, 13, 3, 'RFQ-2026-02-004', '{\"businessName\":\"National Bookstore\",\"date\":\"2026-02-11\",\"address\":\"Lim ket kai\",\"items\":[{\"seqNo\":\"1\",\"stockNo\":\"PR-2026-0001\",\"qty\":\"1\",\"unit\":\"bundle\",\"description\":\"paper clips\",\"unitCost\":\"80\",\"totalCost\":\"80.00\",\"prItemIndex\":0}],\"canvassedBy\":{\"loggedInUser\":\"employee employee\",\"additionalName\":null},\"communicatedBy\":{\"name\":\"Peter Dave\",\"position\":\"Assistant Aide\",\"date\":\"2026-02-11\",\"tinNo\":\"9000129\",\"phone\":\"09876543211\",\"email\":null},\"approver\":{\"name\":null,\"title\":null},\"requirements\":{\"vat\":true,\"businessPermit\":true,\"taxClearance\":false,\"philReg\":false},\"paymentTerms\":\"Cash and Card\"}', 'pending', NULL, '2026-02-11 07:01:33', '2026-02-11 07:01:33'),
(5, 14, 3, 'RFQ-2026-02-005', '{\"businessName\":\"zity hardware\",\"date\":\"2026-02-11\",\"address\":\"tablon highway\",\"items\":[{\"seqNo\":\"1\",\"stockNo\":\"PR-2026-0001\",\"qty\":\"1\",\"unit\":\"set\",\"description\":\"office chair and table\",\"unitCost\":\"12000\",\"totalCost\":\"12000.00\",\"prItemIndex\":0}],\"canvassedBy\":{\"loggedInUser\":\"employee employee\",\"additionalName\":null},\"communicatedBy\":{\"name\":\"pater curpoz\",\"position\":\"bac person\",\"date\":\"2026-02-11\",\"tinNo\":null,\"phone\":null,\"email\":null},\"approver\":{\"name\":null,\"title\":null},\"requirements\":{\"vat\":false,\"businessPermit\":true,\"taxClearance\":false,\"philReg\":false},\"paymentTerms\":\"cash\"}', 'pending', NULL, '2026-02-11 08:11:03', '2026-02-11 08:11:03'),
(6, 14, 3, 'RFQ-2026-02-006', '{\"businessName\":\"city hardware\",\"date\":\"2026-02-11\",\"address\":\"tablon city\",\"items\":[{\"seqNo\":\"1\",\"stockNo\":\"PR-2026-0001\",\"qty\":\"1\",\"unit\":\"set\",\"description\":\"office chair and table\",\"unitCost\":\"12000\",\"totalCost\":\"12000.00\",\"prItemIndex\":0}],\"canvassedBy\":{\"loggedInUser\":\"employee employee\",\"additionalName\":null},\"communicatedBy\":{\"name\":\"peter\",\"position\":\"bottom\",\"date\":\"2026-02-11\",\"tinNo\":null,\"phone\":null,\"email\":null},\"approver\":{\"name\":null,\"title\":null},\"requirements\":{\"vat\":true,\"businessPermit\":false,\"taxClearance\":false,\"philReg\":false},\"paymentTerms\":\"cash\"}', 'pending', NULL, '2026-02-11 08:14:06', '2026-02-11 08:14:06'),
(7, 14, 3, 'RFQ-2026-02-007', '{\"businessName\":\"city hardware\",\"date\":\"2026-02-11\",\"address\":\"gusa\",\"items\":[{\"seqNo\":\"1\",\"stockNo\":\"PR-2026-0001\",\"qty\":\"1\",\"unit\":\"set\",\"description\":\"office chair and table\",\"unitCost\":\"12000\",\"totalCost\":\"12000.00\",\"prItemIndex\":0}],\"canvassedBy\":{\"loggedInUser\":\"employee employee\",\"additionalName\":null},\"communicatedBy\":{\"name\":\"peter curpoz\",\"position\":\"assistant aide\",\"date\":\"2026-02-11\",\"tinNo\":null,\"phone\":null,\"email\":null},\"approver\":{\"name\":null,\"title\":null},\"requirements\":{\"vat\":true,\"businessPermit\":false,\"taxClearance\":false,\"philReg\":false},\"paymentTerms\":\"cash\"}', 'pending', NULL, '2026-02-11 08:16:52', '2026-02-11 08:16:52');

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('8Vd2isM4pNS12qkezEUfxlFCXDzTf7530kji4SK1', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:147.0) Gecko/20100101 Firefox/147.0', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoicGZPRlJraTdqWXlxQ0Q3YVlTQWl6dFk0NHd5R2l0T1JtN1R1eWg5dSI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9fQ==', 1771829692),
('giPu3DHIuw9y8o9NByH4RRyEHavNjJJAfJt2MLNW', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:147.0) Gecko/20100101 Firefox/147.0', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoiZnlxYkdDbXVIbEVwRDFwb2pqSUc5ZWdPamRiYzRzb3F4ejJkeXN0WiI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6NDA6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9lbXBsb3llZV9kYXNoYm9hcmQiO3M6NToicm91dGUiO3M6MTg6ImVtcGxveWVlLmRhc2hib2FyZCI7fXM6NzoidXNlcl9pZCI7aToxO3M6NDoicm9sZSI7czo4OiJlbXBsb3llZSI7fQ==', 1771837531),
('J2RRvfH4IwJRiMx3MFkPFtDuO8MeihSiQwEeixAH', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.3 Safari/605.1.15', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiTkVxanU1d0lBbkExMkNCV1UwUWFFWEZhdVR3UDN4UGlrN2htWGVIayI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9fQ==', 1771829591),
('KEvZI92A8UUkpOzSQNf1XxKnUccILvH9qAqR8RAU', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:147.0) Gecko/20100101 Firefox/147.0', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiQ2Nqa0pWWmJNOTE3WTdvSGNNUHdPNXpteXBFTlhLYkZyQms1enU1MCI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9fQ==', 1771827020),
('mTT2FqNSPhBdnYNgNrAHTAVQP0bGBvsQq1r3HxlQ', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.3 Safari/605.1.15', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoiWDlmSTRJczNNdVpXT1BPQWxqZUpKdEhDemw0UnFqNjJ6MmhUYUVtcyI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6NDg6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9oZWFkL3JlcXVlc3RzP3JlcXVlc3RfaWQ9MSI7czo1OiJyb3V0ZSI7czoxMzoiaGVhZC5yZXF1ZXN0cyI7fXM6NzoidXNlcl9pZCI7aToxO3M6NDoicm9sZSI7czo0OiJoZWFkIjt9', 1771834068),
('s7JiTmDKBx3d2lC5oJ6tMDD8Rwohe3LZsLKAcxg6', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:147.0) Gecko/20100101 Firefox/147.0', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiWE1OYWJabUV6VWNtZHdDVHkzSXd5Nm14bjY5TXlUUDlZUnBYT05nZSI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9fQ==', 1771826939),
('yEQIdjKlhCEjeQhPVoqyNiK5ZjNBtJUUh34vZGHY', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:147.0) Gecko/20100101 Firefox/147.0', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoiZkdaakJPVWQ2Y0dLTEVGeDJ0SmlhYjRmR3ptdGlIazU3NXhNSHZGaiI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mjc6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9sb2dpbiI7czo1OiJyb3V0ZSI7czo1OiJsb2dpbiI7fXM6NzoidXNlcl9pZCI7aToxO3M6NDoicm9sZSI7czo4OiJlbXBsb3llZSI7fQ==', 1771830659);

-- --------------------------------------------------------

--
-- Table structure for table `supplies_requests`
--

CREATE TABLE `supplies_requests` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `ris_no` varchar(255) NOT NULL,
  `entity_name` varchar(255) NOT NULL,
  `division` varchar(255) NOT NULL,
  `office` varchar(255) NOT NULL,
  `fund_cluster` varchar(255) NOT NULL,
  `responsibility_center_code` varchar(255) NOT NULL,
  `purpose` text NOT NULL,
  `items` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`items`)),
  `requested_by` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`requested_by`)),
  `requested_by_id` bigint(20) UNSIGNED DEFAULT NULL,
  `requested_at` date DEFAULT NULL,
  `approved_by` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`approved_by`)),
  `issued_by` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`issued_by`)),
  `issued_by_id` bigint(20) UNSIGNED DEFAULT NULL,
  `issued_at` date DEFAULT NULL,
  `received_by` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`received_by`)),
  `received_by_id` bigint(20) UNSIGNED DEFAULT NULL,
  `received_at` date DEFAULT NULL,
  `status` varchar(255) NOT NULL DEFAULT 'submitted',
  `approved_by_id` bigint(20) UNSIGNED DEFAULT NULL,
  `approved_at` date DEFAULT NULL,
  `rejected_by_id` bigint(20) UNSIGNED DEFAULT NULL,
  `approval_notes` text DEFAULT NULL,
  `rejection_reason` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `first_name` varchar(255) DEFAULT NULL,
  `last_name` varchar(255) DEFAULT NULL,
  `contact_no` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`, `first_name`, `last_name`, `contact_no`) VALUES
(1, 'Test User', 'test@example.com', '2026-02-01 22:02:01', '$2y$12$5sy78GzmJfwhfLhtckVSr.W2wYc6ZlBLXac8Q.4kdtLnVBPj79XqS', '2FKb8QDgNf', '2026-02-01 22:02:01', '2026-02-01 22:02:01', NULL, NULL, NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `accounting_documents`
--
ALTER TABLE `accounting_documents`
  ADD PRIMARY KEY (`id`),
  ADD KEY `accounting_documents_user_id_index` (`user_id`);

--
-- Indexes for table `admins`
--
ALTER TABLE `admins`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `admins_email_unique` (`email`);

--
-- Indexes for table `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `audit_logs_created_at_index` (`created_at`),
  ADD KEY `audit_logs_role_index` (`role`);

--
-- Indexes for table `budget_requests`
--
ALTER TABLE `budget_requests`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `budget_requests_pcv_no_unique` (`pcv_no`),
  ADD KEY `budget_requests_user_id_index` (`user_id`);

--
-- Indexes for table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Indexes for table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Indexes for table `designations`
--
ALTER TABLE `designations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `designations_name_unique` (`name`);

--
-- Indexes for table `divisions`
--
ALTER TABLE `divisions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `divisions_name_unique` (`name`);

--
-- Indexes for table `employees`
--
ALTER TABLE `employees`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `employees_email_unique` (`email`),
  ADD KEY `employees_designation_id_foreign` (`designation_id`);

--
-- Indexes for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indexes for table `heads`
--
ALTER TABLE `heads`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `heads_email_unique` (`email`),
  ADD KEY `heads_designation_id_foreign` (`designation_id`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indexes for table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `offices`
--
ALTER TABLE `offices`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `offices_name_unique` (`name`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `procurement_requests`
--
ALTER TABLE `procurement_requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `procurement_requests_employee_id_foreign` (`employee_id`);

--
-- Indexes for table `requests`
--
ALTER TABLE `requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `requests_employee_id_foreign` (`employee_id`);

--
-- Indexes for table `rfq`
--
ALTER TABLE `rfq`
  ADD PRIMARY KEY (`id`),
  ADD KEY `rfq_procurement_request_id_foreign` (`procurement_request_id`),
  ADD KEY `rfq_employee_id_foreign` (`employee_id`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indexes for table `supplies_requests`
--
ALTER TABLE `supplies_requests`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `supplies_requests_ris_no_unique` (`ris_no`),
  ADD KEY `supplies_requests_user_id_index` (`user_id`),
  ADD KEY `supplies_requests_requested_by_id_foreign` (`requested_by_id`),
  ADD KEY `supplies_requests_approved_by_id_foreign` (`approved_by_id`),
  ADD KEY `supplies_requests_issued_by_id_foreign` (`issued_by_id`),
  ADD KEY `supplies_requests_received_by_id_foreign` (`received_by_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `accounting_documents`
--
ALTER TABLE `accounting_documents`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `admins`
--
ALTER TABLE `admins`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `audit_logs`
--
ALTER TABLE `audit_logs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=557;

--
-- AUTO_INCREMENT for table `budget_requests`
--
ALTER TABLE `budget_requests`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- AUTO_INCREMENT for table `designations`
--
ALTER TABLE `designations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `divisions`
--
ALTER TABLE `divisions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `employees`
--
ALTER TABLE `employees`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `heads`
--
ALTER TABLE `heads`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=238;

--
-- AUTO_INCREMENT for table `offices`
--
ALTER TABLE `offices`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `procurement_requests`
--
ALTER TABLE `procurement_requests`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `requests`
--
ALTER TABLE `requests`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `rfq`
--
ALTER TABLE `rfq`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `supplies_requests`
--
ALTER TABLE `supplies_requests`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `employees`
--
ALTER TABLE `employees`
  ADD CONSTRAINT `employees_designation_id_foreign` FOREIGN KEY (`designation_id`) REFERENCES `designations` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `heads`
--
ALTER TABLE `heads`
  ADD CONSTRAINT `heads_designation_id_foreign` FOREIGN KEY (`designation_id`) REFERENCES `designations` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `procurement_requests`
--
ALTER TABLE `procurement_requests`
  ADD CONSTRAINT `procurement_requests_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `requests`
--
ALTER TABLE `requests`
  ADD CONSTRAINT `requests_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `rfq`
--
ALTER TABLE `rfq`
  ADD CONSTRAINT `rfq_employee_id_foreign` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `rfq_procurement_request_id_foreign` FOREIGN KEY (`procurement_request_id`) REFERENCES `procurement_requests` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `supplies_requests`
--
ALTER TABLE `supplies_requests`
  ADD CONSTRAINT `supplies_requests_approved_by_id_foreign` FOREIGN KEY (`approved_by_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `supplies_requests_issued_by_id_foreign` FOREIGN KEY (`issued_by_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `supplies_requests_received_by_id_foreign` FOREIGN KEY (`received_by_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `supplies_requests_requested_by_id_foreign` FOREIGN KEY (`requested_by_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
