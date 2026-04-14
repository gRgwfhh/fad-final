-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Apr 14, 2026 at 04:56 AM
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
  `status` enum('pending','approved','rejected','completed') NOT NULL DEFAULT 'pending',
  `approved_by_id` bigint(20) UNSIGNED DEFAULT NULL,
  `rejected_by_id` bigint(20) UNSIGNED DEFAULT NULL,
  `approval_notes` text DEFAULT NULL,
  `rejection_reason` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `accounting_documents`
--

INSERT INTO `accounting_documents` (`id`, `user_id`, `document_type`, `coaf_date`, `coaf_procurement_description`, `coaf_total_amount`, `coaf_issued_date`, `status`, `approved_by_id`, `rejected_by_id`, `approval_notes`, `rejection_reason`, `created_at`, `updated_at`) VALUES
(1, 4, 'coaf', '2026-03-02', 'Procurement of Supply and Delivery of High-Performance Laptops and Peripherals for the Engineering Department', '10000', '2026-03-02', 'pending', NULL, NULL, NULL, NULL, '2026-03-02 06:17:06', '2026-03-02 06:17:06'),
(2, 4, 'coaf', '2026-03-02', 'Procurement of Supply and Delivery of High-Performance Laptops and Peripherals for the Engineering Department', '10000', '2026-03-02', 'pending', NULL, NULL, NULL, NULL, '2026-03-02 06:19:55', '2026-03-02 06:19:55'),
(3, 4, 'coaf', '2026-03-02', 'Procurement of Supply and Delivery of High-Performance Laptops and Peripherals for the Engineering Department', '900', '2026-03-02', 'pending', NULL, NULL, NULL, NULL, '2026-03-02 06:22:25', '2026-03-02 06:22:25'),
(4, 4, 'coaf', '2026-03-02', 'Procurement of Supply and Delivery of High-Performance Laptops and Peripherals for the Engineering Department', '500', '2026-03-02', 'pending', NULL, NULL, NULL, NULL, '2026-03-02 06:44:16', '2026-03-02 06:44:16'),
(5, 3, 'coaf', '2026-03-05', 'Testing as a head', '1000', '2026-03-05', 'rejected', NULL, 4, NULL, 'Testing for a Head Request', '2026-03-05 11:20:42', '2026-03-05 13:39:05'),
(6, 5, 'coaf', '2026-03-05', 'Testing CAF for head', '100', '2026-03-05', 'approved', 4, NULL, NULL, NULL, '2026-03-05 13:16:15', '2026-03-05 13:37:36'),
(7, 5, 'coaf', '2026-03-05', 'Testing as a Head 1', '1232', '2026-03-05', 'rejected', NULL, 4, NULL, 'Testing for Head 1', '2026-03-05 13:39:48', '2026-03-05 13:40:12'),
(8, 5, 'coaf', '2026-03-05', 'Testing as a Head 2', '123', '2026-03-05', 'pending', NULL, NULL, NULL, NULL, '2026-03-05 13:51:22', '2026-03-05 13:51:22'),
(9, 5, 'coaf', '2026-03-05', 'Testing as a Head 3', '2323', '2026-03-05', 'pending', NULL, NULL, NULL, NULL, '2026-03-05 13:53:25', '2026-03-05 13:53:25'),
(10, 5, 'coaf', '2026-03-05', 'Testing as a Head 3', '12324', '2026-03-05', 'pending', NULL, NULL, NULL, NULL, '2026-03-05 13:56:04', '2026-03-05 13:56:04'),
(11, 5, 'coaf', '2026-03-05', 'Testing as a Head 4', '290', '2026-03-05', 'pending', NULL, NULL, NULL, NULL, '2026-03-05 14:07:32', '2026-03-05 14:07:32'),
(12, 7, 'coaf', '2026-03-06', 'Testing as HR Head 1', '90', '2026-03-06', 'pending', NULL, NULL, NULL, NULL, '2026-03-06 04:13:48', '2026-03-06 04:13:48'),
(13, 3, 'coaf', '2026-03-25', 'Test Email 1', '123', '2026-03-25', 'approved', 4, NULL, NULL, NULL, '2026-03-25 15:11:23', '2026-03-25 15:17:40'),
(14, 3, 'coaf', '2026-03-25', 'Test Email 2', '2', '2026-03-25', 'approved', 4, NULL, NULL, NULL, '2026-03-25 16:05:50', '2026-03-25 16:20:49'),
(15, 3, 'coaf', '2026-03-25', 'Test Email 2', '2', '2026-03-25', 'approved', 4, NULL, NULL, NULL, '2026-03-25 16:29:03', '2026-03-25 16:29:22'),
(16, 1, 'coaf', '2026-03-25', 'Test Email 3', '3', '2026-03-25', 'approved', 4, NULL, NULL, NULL, '2026-03-25 16:30:51', '2026-03-25 16:31:04'),
(17, 1, 'coaf', '2026-03-25', 'Test Email 3', '3', '2026-03-25', 'approved', 4, NULL, NULL, NULL, '2026-03-25 16:32:27', '2026-03-25 16:32:37'),
(18, 1, 'coaf', '2026-03-25', 'Test Email 4', '4', '2026-03-25', 'rejected', NULL, 4, NULL, 'Test Email 4', '2026-03-25 16:33:35', '2026-03-25 16:33:49'),
(19, 1, 'coaf', '2026-03-25', 'Test Email 5', '5', '2026-03-25', 'pending', NULL, NULL, NULL, NULL, '2026-03-25 16:34:17', '2026-03-25 16:34:17'),
(20, 1, 'coaf', '2026-03-25', 'Test Email 6', '6', '2026-03-25', 'approved', 4, NULL, NULL, NULL, '2026-03-25 16:38:34', '2026-03-25 16:38:57'),
(21, 1, 'coaf', '2026-03-25', 'Test Email 7', '7', '2026-03-25', 'approved', 4, NULL, NULL, NULL, '2026-03-25 16:40:25', '2026-03-25 16:43:11'),
(22, 1, 'coaf', '2026-03-25', 'Test Email 8', '8', '2026-03-25', 'rejected', NULL, 4, NULL, 'Test Email 8', '2026-03-25 16:50:35', '2026-03-25 16:54:53');

-- --------------------------------------------------------

--
-- Table structure for table `admins`
--

CREATE TABLE `admins` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `firstname` varchar(255) NOT NULL,
  `middle_name` varchar(50) DEFAULT NULL,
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

INSERT INTO `admins` (`id`, `firstname`, `middle_name`, `lastname`, `is_online`, `last_activity`, `email`, `password`, `created_at`, `updated_at`) VALUES
(1, 'Matt Anthony', 'Dave', 'Pareja', 1, '2026-04-14 02:07:26', 'admin@gmail.com', '$2y$12$OkBhgB1bGxtqMiAFBN6YwOW9WbYKd8eNLH9aYaMqUa7ffRmFwgnlm', '2026-02-01 22:02:24', '2026-02-01 22:02:24');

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
(556, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #1 from Peter Dave Corpuz', '2026-02-23 08:07:43', '2026-02-23 08:07:43'),
(557, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-23 12:23:49', '2026-02-23 12:23:49'),
(558, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-23 12:24:14', '2026-02-23 12:24:14'),
(559, 'head', 'budget budget', 'budget@gmail.com', 'Login', NULL, '2026-02-23 12:24:30', '2026-02-23 12:24:30'),
(560, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-23 12:25:07', '2026-02-23 12:25:07'),
(561, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-23 12:37:01', '2026-02-23 12:37:01'),
(562, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-02-23 12:37:14', '2026-02-23 12:37:14'),
(563, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-24 03:59:47', '2026-02-24 03:59:47'),
(564, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-24 05:16:47', '2026-02-24 05:16:47'),
(565, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #2', '2026-02-24 05:41:56', '2026-02-24 05:41:56'),
(566, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-24 05:42:09', '2026-02-24 05:42:09'),
(567, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-24 05:42:35', '2026-02-24 05:42:35'),
(568, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #2 from Peter Dave Corpuz', '2026-02-24 05:42:43', '2026-02-24 05:42:43'),
(569, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-24 05:53:07', '2026-02-24 05:53:07'),
(570, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-24 05:53:20', '2026-02-24 05:53:20'),
(571, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-24 06:21:28', '2026-02-24 06:21:28'),
(572, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-24 06:21:49', '2026-02-24 06:21:49'),
(573, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-24 06:22:02', '2026-02-24 06:22:02'),
(574, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #3 - HR Document Request', '2026-02-24 06:25:15', '2026-02-24 06:25:15'),
(575, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #3 from Peter Dave Corpuz', '2026-02-24 06:25:27', '2026-02-24 06:25:27'),
(576, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #4 - HR Document Request', '2026-02-24 06:46:15', '2026-02-24 06:46:15'),
(577, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #4 from Peter Dave Corpuz', '2026-02-24 06:46:35', '2026-02-24 06:46:35'),
(578, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #5 - HR Document Request', '2026-02-24 06:57:48', '2026-02-24 06:57:48'),
(579, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #5 from Peter Dave Corpuz', '2026-02-24 06:57:59', '2026-02-24 06:57:59'),
(580, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-24 07:46:32', '2026-02-24 07:46:32'),
(581, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-24 07:46:47', '2026-02-24 07:46:47'),
(582, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-24 07:49:20', '2026-02-24 07:49:20'),
(583, 'head', 'supplies supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-24 07:49:33', '2026-02-24 07:49:33'),
(584, 'head', 'supplies supplies', 'supplies@gmail.com', 'Logout', NULL, '2026-02-24 07:50:56', '2026-02-24 07:50:56'),
(585, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Login', NULL, '2026-02-24 07:51:13', '2026-02-24 07:51:13'),
(586, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Logout', NULL, '2026-02-24 08:22:59', '2026-02-24 08:22:59'),
(587, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-24 08:23:12', '2026-02-24 08:23:12'),
(588, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-24 08:31:57', '2026-02-24 08:31:57'),
(589, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-24 08:32:34', '2026-02-24 08:32:34'),
(590, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-24 08:36:54', '2026-02-24 08:36:54'),
(591, 'head', 'supplies supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-24 08:37:35', '2026-02-24 08:37:35'),
(592, 'head', 'supplies supplies', 'supplies@gmail.com', 'Logout', NULL, '2026-02-24 08:43:49', '2026-02-24 08:43:49'),
(593, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-24 08:44:00', '2026-02-24 08:44:00'),
(594, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-24 08:45:29', '2026-02-24 08:45:29'),
(595, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-24 08:46:08', '2026-02-24 08:46:08'),
(596, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Login', NULL, '2026-02-24 08:48:53', '2026-02-24 08:48:53'),
(597, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-25 00:04:33', '2026-02-25 00:04:33'),
(598, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-25 00:14:55', '2026-02-25 00:14:55'),
(599, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-25 00:22:51', '2026-02-25 00:22:51'),
(600, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-25 01:09:23', '2026-02-25 01:09:23'),
(601, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-25 01:13:46', '2026-02-25 01:13:46'),
(602, 'head', 'supplies supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-25 01:14:02', '2026-02-25 01:14:02'),
(603, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #6 - HR Document Request', '2026-02-25 03:25:09', '2026-02-25 03:25:09'),
(604, 'head', 'supplies supplies', 'supplies@gmail.com', 'Logout', NULL, '2026-02-25 03:26:01', '2026-02-25 03:26:01'),
(605, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-25 03:26:12', '2026-02-25 03:26:12'),
(606, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-25 03:53:31', '2026-02-25 03:53:31'),
(607, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Submit Request', 'Submitted request #7 - HR Document Request', '2026-02-25 03:54:31', '2026-02-25 03:54:31'),
(608, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #6 from Peter Dave Corpuz', '2026-02-25 03:54:49', '2026-02-25 03:54:49'),
(609, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-25 04:29:53', '2026-02-25 04:29:53'),
(610, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-25 04:30:04', '2026-02-25 04:30:04'),
(611, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-25 06:16:38', '2026-02-25 06:16:38'),
(612, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-25 06:43:48', '2026-02-25 06:43:48'),
(613, 'head', 'supplies supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-25 06:43:58', '2026-02-25 06:43:58'),
(614, 'head', 'supplies supplies', 'supplies@gmail.com', 'Logout', NULL, '2026-02-25 06:44:17', '2026-02-25 06:44:17'),
(615, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-25 06:44:27', '2026-02-25 06:44:27'),
(616, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-25 08:47:29', '2026-02-25 08:47:29'),
(617, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-25 08:47:42', '2026-02-25 08:47:42'),
(618, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-25 11:11:27', '2026-02-25 11:11:27'),
(619, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Login', NULL, '2026-02-25 11:36:57', '2026-02-25 11:36:57'),
(620, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Logout', NULL, '2026-02-25 13:48:28', '2026-02-25 13:48:28'),
(621, 'head', 'supplies supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-25 13:48:40', '2026-02-25 13:48:40'),
(622, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-26 00:13:55', '2026-02-26 00:13:55'),
(623, 'head', 'supplies supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-26 00:14:54', '2026-02-26 00:14:54'),
(624, 'head', 'supplies supplies', 'supplies@gmail.com', 'Logout', NULL, '2026-02-26 00:23:11', '2026-02-26 00:23:11'),
(625, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-26 00:23:21', '2026-02-26 00:23:21'),
(626, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-26 00:34:59', '2026-02-26 00:34:59'),
(627, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-26 00:35:09', '2026-02-26 00:35:09'),
(628, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-26 00:39:31', '2026-02-26 00:39:31'),
(629, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-26 00:39:44', '2026-02-26 00:39:44'),
(630, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-26 00:40:05', '2026-02-26 00:40:05'),
(631, 'head', 'supplies supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-26 00:40:16', '2026-02-26 00:40:16'),
(632, 'head', 'supplies supplies', 'supplies@gmail.com', 'Logout', NULL, '2026-02-26 00:40:32', '2026-02-26 00:40:32'),
(633, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-26 00:40:43', '2026-02-26 00:40:43'),
(634, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-26 02:07:18', '2026-02-26 02:07:18'),
(635, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-26 02:07:29', '2026-02-26 02:07:29'),
(636, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-26 03:17:22', '2026-02-26 03:17:22'),
(637, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-26 03:20:12', '2026-02-26 03:20:12'),
(638, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Login', NULL, '2026-02-26 03:20:26', '2026-02-26 03:20:26'),
(639, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Logout', NULL, '2026-02-26 05:07:55', '2026-02-26 05:07:55'),
(640, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-26 05:08:07', '2026-02-26 05:08:07'),
(641, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-26 05:19:23', '2026-02-26 05:19:23'),
(642, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-26 05:22:46', '2026-02-26 05:22:46'),
(643, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-26 05:23:11', '2026-02-26 05:23:11'),
(644, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-02-26 05:23:20', '2026-02-26 05:23:20'),
(645, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Edit Profile', NULL, '2026-02-26 05:23:36', '2026-02-26 05:23:36'),
(646, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Submit Request', 'Submitted request #8 - HR Document Request', '2026-02-26 05:26:20', '2026-02-26 05:26:20'),
(647, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-26 05:26:27', '2026-02-26 05:26:27'),
(648, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-26 05:26:38', '2026-02-26 05:26:38'),
(649, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Submit Request', 'Submitted request #9 - HR Document Request', '2026-02-26 05:30:25', '2026-02-26 05:30:25'),
(650, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #8 from Juliana Kate dela Rama', '2026-02-26 05:30:44', '2026-02-26 05:30:44'),
(651, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Reject Request', 'Rejected request #9 from Juliana Kate dela Rama. Reason: no no no no no', '2026-02-26 05:40:16', '2026-02-26 05:40:16'),
(652, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-26 05:41:56', '2026-02-26 05:41:56'),
(653, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-02-26 05:42:15', '2026-02-26 05:42:15'),
(654, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-02-26 05:46:31', '2026-02-26 05:46:31'),
(655, 'head', 'supplies supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-26 05:46:42', '2026-02-26 05:46:42'),
(656, 'head', 'supplies supplies', 'supplies@gmail.com', 'Logout', NULL, '2026-02-26 07:35:24', '2026-02-26 07:35:24'),
(657, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-26 07:35:35', '2026-02-26 07:35:35'),
(658, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-26 07:35:52', '2026-02-26 07:35:52'),
(659, 'head', 'supplies supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-26 07:36:05', '2026-02-26 07:36:05'),
(660, 'head', 'supplies supplies', 'supplies@gmail.com', 'Logout', NULL, '2026-02-26 07:51:50', '2026-02-26 07:51:50'),
(661, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-26 07:52:03', '2026-02-26 07:52:03'),
(662, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-26 07:53:45', '2026-02-26 07:53:45'),
(663, 'head', 'supplies supplies', 'supplies@gmail.com', 'Login', NULL, '2026-02-26 07:54:02', '2026-02-26 07:54:02'),
(664, 'head', 'supplies supplies', 'supplies@gmail.com', 'Logout', NULL, '2026-02-26 07:54:16', '2026-02-26 07:54:16'),
(665, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-02-26 07:54:26', '2026-02-26 07:54:26'),
(666, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Logout', NULL, '2026-02-26 08:22:46', '2026-02-26 08:22:46'),
(667, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-02-26 08:22:56', '2026-02-26 08:22:56'),
(668, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-26 08:30:04', '2026-02-26 08:30:04'),
(669, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-26 08:34:44', '2026-02-26 08:34:44'),
(670, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-02-26 08:34:57', '2026-02-26 08:34:57'),
(671, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-26 08:40:10', '2026-02-26 08:40:10'),
(672, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Logout', NULL, '2026-02-26 08:44:20', '2026-02-26 08:44:20'),
(673, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-26 08:44:33', '2026-02-26 08:44:33'),
(674, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-26 08:47:40', '2026-02-26 08:47:40'),
(675, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-02-26 08:48:15', '2026-02-26 08:48:15'),
(676, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-26 08:58:13', '2026-02-26 08:58:13'),
(677, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-26 23:52:42', '2026-02-26 23:52:42'),
(678, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-27 02:32:43', '2026-02-27 02:32:43'),
(679, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-27 02:32:50', '2026-02-27 02:32:50'),
(680, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-27 03:07:17', '2026-02-27 03:07:17'),
(681, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-27 07:35:37', '2026-02-27 07:35:37'),
(682, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-02-27 07:38:46', '2026-02-27 07:38:46'),
(683, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-02-27 07:49:33', '2026-02-27 07:49:33'),
(684, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-27 08:01:55', '2026-02-27 08:01:55'),
(685, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-02-27 11:45:58', '2026-02-27 11:45:58'),
(686, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Logout', NULL, '2026-02-27 11:56:10', '2026-02-27 11:56:10'),
(687, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-02-27 11:56:22', '2026-02-27 11:56:22'),
(688, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-02-27 11:56:46', '2026-02-27 11:56:46'),
(689, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-02-27 11:56:57', '2026-02-27 11:56:57'),
(690, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-02-27 12:05:59', '2026-02-27 12:05:59'),
(691, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-02-27 12:06:10', '2026-02-27 12:06:10'),
(692, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Edit Profile', NULL, '2026-02-27 12:06:27', '2026-02-27 12:06:27'),
(693, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-03-01 02:42:53', '2026-03-01 02:42:53'),
(694, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Logout', NULL, '2026-03-01 04:44:03', '2026-03-01 04:44:03'),
(695, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-03-01 04:44:14', '2026-03-01 04:44:14'),
(696, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-03-01 20:52:24', '2026-03-01 20:52:24'),
(697, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-03-01 23:44:01', '2026-03-01 23:44:01'),
(698, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Login', NULL, '2026-03-01 23:45:10', '2026-03-01 23:45:10'),
(699, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-03-01 23:50:04', '2026-03-01 23:50:04'),
(700, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-03-01 23:50:12', '2026-03-01 23:50:12'),
(701, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Logout', NULL, '2026-03-02 02:24:12', '2026-03-02 02:24:12'),
(702, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-03-02 02:24:23', '2026-03-02 02:24:23'),
(703, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Login', NULL, '2026-03-02 02:51:02', '2026-03-02 02:51:02'),
(704, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-03-02 02:53:33', '2026-03-02 02:53:33'),
(705, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-03-02 02:53:44', '2026-03-02 02:53:44'),
(706, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Submit Request', 'Submitted request #10 - HR Document Request', '2026-03-02 03:05:30', '2026-03-02 03:05:30'),
(707, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-03-02 03:13:24', '2026-03-02 03:13:24'),
(708, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-03-02 03:13:29', '2026-03-02 03:13:29'),
(709, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-03-02 03:13:38', '2026-03-02 03:13:38'),
(710, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-03-02 03:14:44', '2026-03-02 03:14:44'),
(711, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-03-02 03:47:06', '2026-03-02 03:47:06'),
(712, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Logout', NULL, '2026-03-02 03:47:12', '2026-03-02 03:47:12'),
(713, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Login', NULL, '2026-03-02 03:47:22', '2026-03-02 03:47:22'),
(714, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Submit Request', 'Submitted request #11 - HR Document Request', '2026-03-02 04:59:46', '2026-03-02 04:59:46'),
(715, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Submit Request', 'Submitted request #12 - HR Document Request', '2026-03-02 05:00:09', '2026-03-02 05:00:09'),
(716, 'head', 'Accounting Accounting', 'accounting@gmail.com', 'Logout', NULL, '2026-03-02 07:52:47', '2026-03-02 07:52:47'),
(717, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-02 07:53:00', '2026-03-02 07:53:00'),
(718, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-03-02 08:12:13', '2026-03-02 08:12:13'),
(719, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-02 08:13:01', '2026-03-02 08:13:01'),
(720, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-03-02 08:29:13', '2026-03-02 08:29:13'),
(721, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-02 08:29:49', '2026-03-02 08:29:49'),
(722, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-03 01:02:00', '2026-03-03 01:02:00'),
(723, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-03-03 01:25:43', '2026-03-03 01:25:43'),
(724, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-03-03 02:31:43', '2026-03-03 02:31:43'),
(725, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-03 02:31:55', '2026-03-03 02:31:55'),
(726, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-03-03 03:38:11', '2026-03-03 03:38:11'),
(727, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-03 03:38:22', '2026-03-03 03:38:22'),
(728, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-03-03 03:38:37', '2026-03-03 03:38:37'),
(729, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-03 03:38:55', '2026-03-03 03:38:55'),
(730, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-03-03 03:41:25', '2026-03-03 03:41:25'),
(731, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-03 03:41:38', '2026-03-03 03:41:38'),
(732, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-03-03 03:42:06', '2026-03-03 03:42:06'),
(733, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-03 03:42:20', '2026-03-03 03:42:20'),
(734, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-03-03 06:02:48', '2026-03-03 06:02:48'),
(735, 'admin', 'Yana dela Rama', 'admin@gmail.com', 'Login', NULL, '2026-03-03 06:02:58', '2026-03-03 06:02:58'),
(736, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Edit Profile', NULL, '2026-03-03 06:10:07', '2026-03-03 06:10:07'),
(737, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Logout', NULL, '2026-03-03 06:14:35', '2026-03-03 06:14:35'),
(738, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-03 06:14:45', '2026-03-03 06:14:45'),
(739, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-03-03 06:42:27', '2026-03-03 06:42:27'),
(740, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-03 06:42:35', '2026-03-03 06:42:35'),
(741, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-03-03 06:51:44', '2026-03-03 06:51:44'),
(742, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-03 06:51:53', '2026-03-03 06:51:53'),
(743, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-03 08:13:36', '2026-03-03 08:13:36'),
(744, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-03 08:13:48', '2026-03-03 08:13:48'),
(745, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-03-03 08:14:09', '2026-03-03 08:14:09'),
(746, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-03 08:14:22', '2026-03-03 08:14:22'),
(747, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-03 08:44:57', '2026-03-03 08:44:57'),
(748, 'head', 'Janice Beating', 'accounting@gmail.com', 'Login', NULL, '2026-03-03 08:45:09', '2026-03-03 08:45:09'),
(749, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Login', NULL, '2026-03-03 12:52:20', '2026-03-03 12:52:20'),
(750, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-03-03 13:09:20', '2026-03-03 13:09:20'),
(751, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-03-04 00:01:45', '2026-03-04 00:01:45'),
(752, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Logout', NULL, '2026-03-04 05:59:37', '2026-03-04 05:59:37'),
(753, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-03-04 05:59:45', '2026-03-04 05:59:45'),
(754, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-03-04 05:59:59', '2026-03-04 05:59:59'),
(755, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-03-04 06:00:09', '2026-03-04 06:00:09'),
(756, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-04 06:01:00', '2026-03-04 06:01:00'),
(757, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-04 06:01:10', '2026-03-04 06:01:10'),
(758, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-04 06:01:19', '2026-03-04 06:01:19'),
(759, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-03-04 06:01:41', '2026-03-04 06:01:41'),
(760, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-04 06:01:54', '2026-03-04 06:01:54'),
(761, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-03-04 06:02:40', '2026-03-04 06:02:40'),
(762, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-03-04 06:02:50', '2026-03-04 06:02:50'),
(763, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Logout', NULL, '2026-03-04 06:03:42', '2026-03-04 06:03:42'),
(764, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Login', NULL, '2026-03-04 06:03:51', '2026-03-04 06:03:51'),
(765, 'employee', 'Jeah Base Calumba', 'jeah@gmail.com', 'Logout', NULL, '2026-03-04 06:39:31', '2026-03-04 06:39:31'),
(766, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-03-04 06:40:06', '2026-03-04 06:40:06'),
(767, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Submit Request', 'Submitted request #13 - HR Document Request', '2026-03-04 06:43:34', '2026-03-04 06:43:34'),
(768, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-03-04 06:43:40', '2026-03-04 06:43:40'),
(769, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-04 06:43:59', '2026-03-04 06:43:59'),
(770, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #13 from Juliana Kate dela Rama', '2026-03-04 06:44:08', '2026-03-04 06:44:08'),
(771, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #13 from Juliana Kate dela Rama', '2026-03-04 06:44:12', '2026-03-04 06:44:12'),
(772, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #13 from Juliana Kate dela Rama', '2026-03-04 06:44:17', '2026-03-04 06:44:17'),
(773, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #12 from Juliana Kate dela Rama', '2026-03-04 06:47:34', '2026-03-04 06:47:34'),
(774, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Submit Request', 'Submitted request #14 - HR Document Request', '2026-03-04 07:01:49', '2026-03-04 07:01:49'),
(775, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #14 from Juliana Kate dela Rama', '2026-03-04 07:02:08', '2026-03-04 07:02:08'),
(776, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Logout', NULL, '2026-03-04 07:22:17', '2026-03-04 07:22:17'),
(777, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-03-04 07:22:27', '2026-03-04 07:22:27'),
(778, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-04 07:23:21', '2026-03-04 07:23:21'),
(779, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-04 07:23:31', '2026-03-04 07:23:31'),
(780, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-05 00:15:09', '2026-03-05 00:15:09'),
(781, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-05 00:15:37', '2026-03-05 00:15:37'),
(782, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-03-05 00:18:40', '2026-03-05 00:18:40'),
(783, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-03-05 03:16:23', '2026-03-05 03:16:23'),
(784, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-03-05 03:17:25', '2026-03-05 03:17:25'),
(785, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-03-05 03:17:37', '2026-03-05 03:17:37'),
(786, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-03-05 05:33:51', '2026-03-05 05:33:51'),
(787, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Edit Profile', NULL, '2026-03-05 05:34:01', '2026-03-05 05:34:01'),
(788, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-05 05:35:15', '2026-03-05 05:35:15'),
(789, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Edit Profile', NULL, '2026-03-05 06:21:23', '2026-03-05 06:21:23'),
(790, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-05 07:52:37', '2026-03-05 07:52:37'),
(791, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-03-05 07:59:21', '2026-03-05 07:59:21'),
(792, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Login', NULL, '2026-03-05 07:59:33', '2026-03-05 07:59:33'),
(793, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Logout', NULL, '2026-03-05 08:34:25', '2026-03-05 08:34:25'),
(794, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-05 08:34:43', '2026-03-05 08:34:43'),
(795, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Edit Profile', NULL, '2026-03-05 08:45:34', '2026-03-05 08:45:34'),
(796, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Edit Profile', NULL, '2026-03-05 08:46:41', '2026-03-05 08:46:41'),
(797, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Edit Profile', NULL, '2026-03-05 08:47:53', '2026-03-05 08:47:53'),
(798, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Edit Profile', NULL, '2026-03-05 08:57:00', '2026-03-05 08:57:00'),
(799, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-05 10:50:29', '2026-03-05 10:50:29'),
(800, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Submit Request', 'Submitted request #15 - HR Document Request', '2026-03-05 11:06:15', '2026-03-05 11:06:15'),
(801, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-05 11:06:33', '2026-03-05 11:06:33'),
(802, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-05 11:07:02', '2026-03-05 11:07:02'),
(803, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-05 11:08:23', '2026-03-05 11:08:23'),
(804, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Logout', NULL, '2026-03-05 11:09:14', '2026-03-05 11:09:14'),
(805, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-05 11:10:08', '2026-03-05 11:10:08'),
(806, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-05 11:10:38', '2026-03-05 11:10:38'),
(807, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-03-05 11:11:01', '2026-03-05 11:11:01'),
(808, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-05 11:11:14', '2026-03-05 11:11:14'),
(809, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-05 11:11:25', '2026-03-05 11:11:25'),
(810, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-05 11:11:42', '2026-03-05 11:11:42');
INSERT INTO `audit_logs` (`id`, `role`, `user_name`, `email`, `action`, `details`, `created_at`, `updated_at`) VALUES
(811, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-03-05 11:20:49', '2026-03-05 11:20:49'),
(812, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Login', NULL, '2026-03-05 11:21:49', '2026-03-05 11:21:49'),
(813, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Logout', NULL, '2026-03-05 11:22:26', '2026-03-05 11:22:26'),
(814, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Login', NULL, '2026-03-05 11:23:17', '2026-03-05 11:23:17'),
(815, 'admin', 'Matt Anthony Pareja', 'accounting@gmail.com', 'Manage Account', NULL, '2026-03-05 12:06:17', '2026-03-05 12:06:17'),
(816, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Logout', NULL, '2026-03-05 12:06:28', '2026-03-05 12:06:28'),
(817, 'head', 'Janice Beating', 'accounting@gmail.com', 'Login', NULL, '2026-03-05 12:06:55', '2026-03-05 12:06:55'),
(818, 'head', 'Janice Beating', 'accounting@gmail.com', 'Logout', NULL, '2026-03-05 12:10:59', '2026-03-05 12:10:59'),
(819, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-05 12:11:12', '2026-03-05 12:11:12'),
(820, 'head', 'Janice Beating', 'accounting@gmail.com', 'Login', NULL, '2026-03-05 12:30:53', '2026-03-05 12:30:53'),
(821, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-05 13:14:56', '2026-03-05 13:14:56'),
(822, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-05 13:15:42', '2026-03-05 13:15:42'),
(823, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-05 13:16:33', '2026-03-05 13:16:33'),
(824, 'head', 'Janice Beating', 'accounting@gmail.com', 'Logout', NULL, '2026-03-05 13:22:09', '2026-03-05 13:22:09'),
(825, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-05 13:22:50', '2026-03-05 13:22:50'),
(826, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #15 from Pardise Mimbantas', '2026-03-05 13:23:03', '2026-03-05 13:23:03'),
(827, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-05 13:30:49', '2026-03-05 13:30:49'),
(828, 'head', 'Janice Beating', 'accounting@gmail.com', 'Login', NULL, '2026-03-05 13:31:04', '2026-03-05 13:31:04'),
(829, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-05 13:39:59', '2026-03-05 13:39:59'),
(830, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-05 13:50:46', '2026-03-05 13:50:46'),
(831, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Submit Request', 'Submitted request #16 - HR Document Request', '2026-03-05 13:53:04', '2026-03-05 13:53:04'),
(832, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Submit Request', 'Submitted request #17 - HR Document Request', '2026-03-05 14:06:49', '2026-03-05 14:06:49'),
(833, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Edit Profile', NULL, '2026-03-05 14:11:14', '2026-03-05 14:11:14'),
(834, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Edit Profile', NULL, '2026-03-05 14:12:22', '2026-03-05 14:12:22'),
(835, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Edit Profile', NULL, '2026-03-05 14:12:38', '2026-03-05 14:12:38'),
(836, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Edit Profile', NULL, '2026-03-05 14:17:52', '2026-03-05 14:17:52'),
(837, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Edit Profile', NULL, '2026-03-05 14:18:13', '2026-03-05 14:18:13'),
(838, 'head', 'Janice Beating', 'accounting@gmail.com', 'Edit Profile', NULL, '2026-03-05 14:35:41', '2026-03-05 14:35:41'),
(839, 'head', 'Janice Beating', 'accounting@gmail.com', 'Submit Request', 'Submitted request #18 - HR Document Request', '2026-03-05 14:36:11', '2026-03-05 14:36:11'),
(840, 'head', 'Janice Beating', 'accounting@gmail.com', 'Logout', NULL, '2026-03-05 15:02:56', '2026-03-05 15:02:56'),
(841, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-05 15:03:09', '2026-03-05 15:03:09'),
(842, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-06 03:57:48', '2026-03-06 03:57:48'),
(843, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-06 03:58:31', '2026-03-06 03:58:31'),
(844, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Edit Profile', NULL, '2026-03-06 04:14:16', '2026-03-06 04:14:16'),
(845, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-03-06 04:15:33', '2026-03-06 04:15:33'),
(846, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-06 04:15:42', '2026-03-06 04:15:42'),
(847, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Submit Request', 'Submitted request #19 - HR Document Request', '2026-03-06 05:06:34', '2026-03-06 05:06:34'),
(848, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-06 05:24:35', '2026-03-06 05:24:35'),
(849, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-03-06 05:24:47', '2026-03-06 05:24:47'),
(850, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Logout', NULL, '2026-03-06 05:36:27', '2026-03-06 05:36:27'),
(851, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-06 05:36:36', '2026-03-06 05:36:36'),
(852, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-06 05:39:12', '2026-03-06 05:39:12'),
(853, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Login', NULL, '2026-03-06 05:39:20', '2026-03-06 05:39:20'),
(854, 'employee', 'Juliana Kate dela Rama', 'juls@gmail.com', 'Logout', NULL, '2026-03-06 05:56:24', '2026-03-06 05:56:24'),
(855, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-06 05:56:33', '2026-03-06 05:56:33'),
(856, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-03-06 07:37:01', '2026-03-06 07:37:01'),
(857, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-06 07:37:42', '2026-03-06 07:37:42'),
(858, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Submit Request', 'Submitted request #20 - HR Document Request', '2026-03-06 08:02:54', '2026-03-06 08:02:54'),
(859, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #20 from Alanisah Macagaan', '2026-03-06 08:03:39', '2026-03-06 08:03:39'),
(860, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Submit Request', 'Submitted request #21 - HR Document Request', '2026-03-06 08:07:04', '2026-03-06 08:07:04'),
(861, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #21 from Alanisah Macagaan', '2026-03-06 08:07:17', '2026-03-06 08:07:17'),
(862, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Submit Request', 'Submitted request #22 - HR Document Request', '2026-03-06 08:08:43', '2026-03-06 08:08:43'),
(863, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #22 from Alanisah Macagaan', '2026-03-06 08:09:03', '2026-03-06 08:09:03'),
(864, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Submit Request', 'Submitted request #23 - HR Document Request', '2026-03-06 08:09:20', '2026-03-06 08:09:20'),
(865, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Reject Request', 'Rejected request #23 from Alanisah Macagaan. Reason: Testing as HR Head 1234567', '2026-03-06 08:09:30', '2026-03-06 08:09:30'),
(866, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-06 08:12:15', '2026-03-06 08:12:15'),
(867, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-06 08:12:24', '2026-03-06 08:12:24'),
(868, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Edit Profile', NULL, '2026-03-06 08:38:26', '2026-03-06 08:38:26'),
(869, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-12 02:07:34', '2026-03-12 02:07:34'),
(870, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-12 02:24:08', '2026-03-12 02:24:08'),
(871, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-12 05:49:35', '2026-03-12 05:49:35'),
(872, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-12 05:51:59', '2026-03-12 05:51:59'),
(873, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-12 06:22:37', '2026-03-12 06:22:37'),
(874, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-12 06:26:18', '2026-03-12 06:26:18'),
(875, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-12 06:26:18', '2026-03-12 06:26:18'),
(876, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Submit Request', 'Submitted request #24 - HR Document Request', '2026-03-12 07:45:08', '2026-03-12 07:45:08'),
(877, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #24 from Pardise Mimbantas', '2026-03-12 07:45:34', '2026-03-12 07:45:34'),
(878, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Submit Request', 'Submitted request #25 - HR Document Request', '2026-03-12 07:46:09', '2026-03-12 07:46:09'),
(879, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Reject Request', 'Rejected request #25 from Pardise Mimbantas. Reason: Testing 123', '2026-03-12 07:46:20', '2026-03-12 07:46:20'),
(880, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-12 07:46:43', '2026-03-12 07:46:43'),
(881, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Login', NULL, '2026-03-12 07:47:02', '2026-03-12 07:47:02'),
(882, 'head', 'Alanisah Macagaan', 'alanisah@gmail.com', 'Logout', NULL, '2026-03-12 07:56:22', '2026-03-12 07:56:22'),
(883, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-03-12 07:57:55', '2026-03-12 07:57:55'),
(884, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-12 08:07:03', '2026-03-12 08:07:03'),
(885, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-12 08:07:53', '2026-03-12 08:07:53'),
(886, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-12 08:13:41', '2026-03-12 08:13:41'),
(887, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-03-12 11:33:27', '2026-03-12 11:33:27'),
(888, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-03-12 11:33:28', '2026-03-12 11:33:28'),
(889, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-03-12 11:33:29', '2026-03-12 11:33:29'),
(890, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-12 12:00:06', '2026-03-12 12:00:06'),
(891, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-12 12:02:17', '2026-03-12 12:02:17'),
(892, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #26 - HR Document Request', '2026-03-12 12:13:06', '2026-03-12 12:13:06'),
(893, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-03-12 12:15:31', '2026-03-12 12:15:31'),
(894, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-12 12:15:53', '2026-03-12 12:15:53'),
(895, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #26 from employee employee', '2026-03-12 12:16:23', '2026-03-12 12:16:23'),
(896, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-12 12:17:12', '2026-03-12 12:17:12'),
(897, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #27 - HR Document Request', '2026-03-12 12:17:48', '2026-03-12 12:17:48'),
(898, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #27 from employee employee', '2026-03-12 12:18:10', '2026-03-12 12:18:10'),
(899, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-12 12:25:20', '2026-03-12 12:25:20'),
(900, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-12 12:25:33', '2026-03-12 12:25:33'),
(901, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #28 - HR Document Request', '2026-03-12 12:27:17', '2026-03-12 12:27:17'),
(902, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #28 from employee employee', '2026-03-12 12:28:04', '2026-03-12 12:28:04'),
(903, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Edit Profile', NULL, '2026-03-12 14:26:33', '2026-03-12 14:26:33'),
(904, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Edit Profile', NULL, '2026-03-12 14:27:17', '2026-03-12 14:27:17'),
(905, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Edit Profile', NULL, '2026-03-12 14:32:44', '2026-03-12 14:32:44'),
(906, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-12 14:43:16', '2026-03-12 14:43:16'),
(907, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-12 14:43:44', '2026-03-12 14:43:44'),
(908, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-12 14:44:03', '2026-03-12 14:44:03'),
(909, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-03-17 02:36:55', '2026-03-17 02:36:55'),
(910, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-17 02:38:50', '2026-03-17 02:38:50'),
(911, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-17 02:55:13', '2026-03-17 02:55:13'),
(912, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-17 02:57:02', '2026-03-17 02:57:02'),
(913, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-17 03:12:45', '2026-03-17 03:12:45'),
(914, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-17 03:13:59', '2026-03-17 03:13:59'),
(915, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-17 03:14:09', '2026-03-17 03:14:09'),
(916, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-17 03:15:37', '2026-03-17 03:15:37'),
(917, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-17 03:15:47', '2026-03-17 03:15:47'),
(918, 'employee', 'employee employee', 'employee@sample.com', 'Logout', NULL, '2026-03-17 03:16:29', '2026-03-17 03:16:29'),
(919, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Edit Profile', NULL, '2026-03-17 04:23:13', '2026-03-17 04:23:13'),
(920, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-03-17 04:23:51', '2026-03-17 04:23:51'),
(921, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Edit Profile', NULL, '2026-03-17 04:26:59', '2026-03-17 04:26:59'),
(922, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Edit Profile', NULL, '2026-03-17 04:27:19', '2026-03-17 04:27:19'),
(923, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-17 04:33:58', '2026-03-17 04:33:58'),
(924, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Edit Profile', NULL, '2026-03-17 04:44:21', '2026-03-17 04:44:21'),
(925, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Edit Profile', NULL, '2026-03-17 04:54:24', '2026-03-17 04:54:24'),
(926, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-17 05:52:15', '2026-03-17 05:52:15'),
(927, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-17 05:52:28', '2026-03-17 05:52:28'),
(928, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-17 05:54:59', '2026-03-17 05:54:59'),
(929, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-17 05:55:12', '2026-03-17 05:55:12'),
(930, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-17 06:11:41', '2026-03-17 06:11:41'),
(931, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #29 - HR Document Request', '2026-03-17 06:11:54', '2026-03-17 06:11:54'),
(932, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-03-24 15:39:16', '2026-03-24 15:39:16'),
(933, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Edit Profile', NULL, '2026-03-24 15:39:49', '2026-03-24 15:39:49'),
(934, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Logout', NULL, '2026-03-24 15:40:06', '2026-03-24 15:40:06'),
(935, 'employee', 'employee employee', 'employee@sample.com', 'Login', NULL, '2026-03-24 15:40:18', '2026-03-24 15:40:18'),
(936, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-24 15:40:52', '2026-03-24 15:40:52'),
(937, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-24 15:41:44', '2026-03-24 15:41:44'),
(938, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-24 15:46:31', '2026-03-24 15:46:31'),
(939, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Login', NULL, '2026-03-24 15:46:42', '2026-03-24 15:46:42'),
(940, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Edit Profile', NULL, '2026-03-24 15:53:54', '2026-03-24 15:53:54'),
(941, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Edit Profile', NULL, '2026-03-24 16:10:25', '2026-03-24 16:10:25'),
(942, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-24 16:11:27', '2026-03-24 16:11:27'),
(943, 'employee', 'employee employee', 'employee@sample.com', 'Edit Profile', NULL, '2026-03-24 16:15:30', '2026-03-24 16:15:30'),
(944, 'employee', 'employee employee', 'employee@sample.com', 'Submit Request', 'Submitted request #30 - HR Document Request', '2026-03-24 16:15:48', '2026-03-24 16:15:48'),
(945, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Logout', NULL, '2026-03-24 16:15:53', '2026-03-24 16:15:53'),
(946, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-24 16:16:11', '2026-03-24 16:16:11'),
(947, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Approve Request', 'Approved request #30 from employee employee', '2026-03-24 16:16:30', '2026-03-24 16:16:30'),
(948, 'head', 'Jermelyn Dacula', 'zyleandre@gmail.com', 'Edit Profile', NULL, '2026-03-24 17:07:41', '2026-03-24 17:07:41'),
(949, 'employee', 'employee employee', 'itshardtonameyou@gmail.com', 'Edit Profile', NULL, '2026-03-24 17:08:01', '2026-03-24 17:08:01'),
(950, 'employee', 'employee employee', 'itshardtonameyou@gmail.com', 'Submit Request', 'Submitted request #31 - HR Document Request', '2026-03-24 17:08:51', '2026-03-24 17:08:51'),
(951, 'employee', 'employee employee', 'itshardtonameyou@gmail.com', 'Submit Request', 'Submitted request #32 - HR Document Request', '2026-03-24 17:08:55', '2026-03-24 17:08:55'),
(952, 'employee', 'employee employee', 'itshardtonameyou@gmail.com', 'Submit Request', 'Submitted request #33 - HR Document Request', '2026-03-24 17:11:08', '2026-03-24 17:11:08'),
(953, 'head', 'Jermelyn Dacula', 'zyleandre@gmail.com', 'Logout', NULL, '2026-03-24 17:14:03', '2026-03-24 17:14:03'),
(954, 'head', 'Jermelyn Dacula', 'zyleandre@gmail.com', 'Login', NULL, '2026-03-24 17:14:13', '2026-03-24 17:14:13'),
(955, 'head', 'Jermelyn Dacula', 'zyleandre@gmail.com', 'Logout', NULL, '2026-03-24 17:14:18', '2026-03-24 17:14:18'),
(956, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-24 17:14:30', '2026-03-24 17:14:30'),
(957, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-03-24 17:14:53', '2026-03-24 17:14:53'),
(958, 'head', 'Jermelyn Dacula', 'zyleandre@gmail.com', 'Login', NULL, '2026-03-24 17:15:02', '2026-03-24 17:15:02'),
(959, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Edit Profile', NULL, '2026-03-24 17:15:17', '2026-03-24 17:15:17'),
(960, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-24 17:15:20', '2026-03-24 17:15:20'),
(961, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-24 17:15:30', '2026-03-24 17:15:30'),
(962, 'head', 'Pardise Mimbantas', 'zyleandre@gmail.com', 'Edit Profile', NULL, '2026-03-24 17:15:43', '2026-03-24 17:15:43'),
(963, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Edit Profile', NULL, '2026-03-24 17:34:09', '2026-03-24 17:34:09'),
(964, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-03-24 17:34:14', '2026-03-24 17:34:14'),
(965, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-24 17:34:23', '2026-03-24 17:34:23'),
(966, 'head', 'Jermelyn Dacula', 'zyleandre@gmail.com', 'Edit Profile', NULL, '2026-03-24 17:34:31', '2026-03-24 17:34:31'),
(967, 'employee', 'employee employee', 'itshardtonameyou@gmail.com', 'Submit Request', 'Submitted request #34 - HR Document Request', '2026-03-24 17:34:49', '2026-03-24 17:34:49'),
(968, 'head', 'Jermelyn Dacula', 'zyleandre@gmail.com', 'Approve Request', 'Approved request #34 from employee employee', '2026-03-24 17:36:22', '2026-03-24 17:36:22'),
(969, 'employee', 'employee employee', 'itshardtonameyou@gmail.com', 'Submit Request', 'Submitted request #35 - HR Document Request', '2026-03-24 17:40:25', '2026-03-24 17:40:25'),
(970, 'head', 'Jermelyn Dacula', 'zyleandre@gmail.com', 'Reject Request', 'Rejected request #35 from employee employee. Reason: Test Email Decline', '2026-03-24 17:41:03', '2026-03-24 17:41:03'),
(971, 'head', 'Jermelyn Dacula', 'zyleandre@gmail.com', 'Login', NULL, '2026-03-25 04:48:33', '2026-03-25 04:48:33'),
(972, 'employee', 'employee employee', 'itshardtonameyou@gmail.com', 'Login', NULL, '2026-03-25 04:48:49', '2026-03-25 04:48:49'),
(973, 'head', 'Jermelyn Dacula', 'zyleandre@gmail.com', 'Reject Request', 'Rejected request #33 from employee employee. Reason: Test Email 2', '2026-03-25 04:49:27', '2026-03-25 04:49:27'),
(974, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Edit Profile', NULL, '2026-03-25 04:50:40', '2026-03-25 04:50:40'),
(975, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-25 04:50:44', '2026-03-25 04:50:44'),
(976, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-25 04:50:53', '2026-03-25 04:50:53'),
(977, 'head', 'Pardise Mimbantas', 'zyleandre@gmail.com', 'Edit Profile', NULL, '2026-03-25 04:51:24', '2026-03-25 04:51:24'),
(978, 'employee', 'employee employee', 'itshardtonameyou@gmail.com', 'Login', NULL, '2026-03-25 12:41:08', '2026-03-25 12:41:08'),
(979, 'head', 'Pardise Mimbantas', 'zyleandre@gmail.com', 'Login', NULL, '2026-03-25 15:03:32', '2026-03-25 15:03:32'),
(980, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Edit Profile', NULL, '2026-03-25 15:03:53', '2026-03-25 15:03:53'),
(981, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-03-25 15:03:58', '2026-03-25 15:03:58'),
(982, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Login', NULL, '2026-03-25 15:04:10', '2026-03-25 15:04:10'),
(983, 'head', 'Jermelyn Dacula', 'jermelyn@gmail.com', 'Logout', NULL, '2026-03-25 15:05:57', '2026-03-25 15:05:57'),
(984, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Login', NULL, '2026-03-25 15:06:14', '2026-03-25 15:06:14'),
(985, 'head', 'Pardise Mimbantas', 'pardise@gmail.com', 'Logout', NULL, '2026-03-25 15:07:13', '2026-03-25 15:07:13'),
(986, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Login', NULL, '2026-03-25 15:09:58', '2026-03-25 15:09:58'),
(987, 'admin', 'Matt Anthony Pareja', 'accounting@gmail.com', 'Manage Account', NULL, '2026-03-25 15:10:27', '2026-03-25 15:10:27'),
(988, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Logout', NULL, '2026-03-25 15:10:37', '2026-03-25 15:10:37'),
(989, 'head', 'Janice Beating', 'accounting@gmail.com', 'Login', NULL, '2026-03-25 15:10:46', '2026-03-25 15:10:46'),
(990, 'head', 'Janice Beating', 'zyleandre@gmail.com', 'Edit Profile', NULL, '2026-03-25 15:11:06', '2026-03-25 15:11:06'),
(991, 'employee', 'employee employee', 'itshardtonameyou@gmail.com', 'Logout', NULL, '2026-03-25 15:27:28', '2026-03-25 15:27:28'),
(992, 'employee', 'employee employee', 'itshardtonameyou@gmail.com', 'Login', NULL, '2026-03-25 15:28:30', '2026-03-25 15:28:30'),
(993, 'employee', 'employee employee', 'itshardtonameyou@gmail.com', 'Login', NULL, '2026-03-25 16:04:51', '2026-03-25 16:04:51'),
(994, 'employee', 'employee employee', 'employee@gmail.com', 'Edit Profile', NULL, '2026-03-25 16:30:03', '2026-03-25 16:30:03'),
(995, 'employee', 'employee employee', 'employee@gmail.com', 'Logout', NULL, '2026-03-25 16:30:20', '2026-03-25 16:30:20'),
(996, 'employee', 'Peter Dave Corpuz', 'peter@gmail.com', 'Login', NULL, '2026-03-25 16:30:33', '2026-03-25 16:30:33'),
(997, 'employee', 'Peter Dave Corpuz', 'itshardtonameyou@gmail.com', 'Edit Profile', NULL, '2026-03-25 16:33:25', '2026-03-25 16:33:25'),
(998, 'employee', 'Peter Dave Corpuz', 'itshardtonameyou@gmail.com', 'Login', NULL, '2026-03-26 03:32:00', '2026-03-26 03:32:00'),
(999, 'employee', 'Peter Dave Corpuz', 'itshardtonameyou@gmail.com', 'Login', NULL, '2026-03-26 14:25:22', '2026-03-26 14:25:22'),
(1000, 'employee', 'Peter Dave Corpuz', 'itshardtonameyou@gmail.com', 'Login', NULL, '2026-03-26 16:34:15', '2026-03-26 16:34:15'),
(1001, 'employee', 'Peter Dave Corpuz', 'itshardtonameyou@gmail.com', 'Login', NULL, '2026-03-27 05:14:00', '2026-03-27 05:14:00'),
(1002, 'admin', 'Matt Anthony Pareja', 'admin@gmail.com', 'Login', NULL, '2026-04-14 02:07:26', '2026-04-14 02:07:26'),
(1003, 'employee', 'employee employee', 'employee@gmail.com', 'Login', NULL, '2026-04-14 02:23:13', '2026-04-14 02:23:13'),
(1004, 'employee', 'employee employee', 'employee@gmail.com', 'Logout', NULL, '2026-04-14 02:23:21', '2026-04-14 02:23:21'),
(1005, 'employee', 'employee employee', 'employee@gmail.com', 'Login', NULL, '2026-04-14 02:23:47', '2026-04-14 02:23:47'),
(1006, 'employee', 'employee employee', 'employee@gmail.com', 'Logout', NULL, '2026-04-14 02:23:53', '2026-04-14 02:23:53'),
(1007, 'admin', 'Matt Anthony Pareja', 'employee@gmail.com', 'Delete Account', NULL, '2026-04-14 02:32:01', '2026-04-14 02:32:01'),
(1008, 'admin', 'Matt Anthony Pareja', 'itshardtonameyou@gmail.com', 'Manage Account', NULL, '2026-04-14 02:56:01', '2026-04-14 02:56:01'),
(1009, 'employee', 'Peter Dave Corpuz', 'itshardtonameyou@gmail.com', 'Login', NULL, '2026-04-14 02:56:05', '2026-04-14 02:56:05');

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
  `status` enum('pending','approved','rejected','liquidated') NOT NULL DEFAULT 'pending',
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
(1, 4, 'PENDING-2026-00001', '2026-03-03', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Juliana Kate Villarmino dela Rama', 'CDO', '40-001-030-0010', '[\"emergency\"]', '[\"1000\"]', 'Juliana Kate Villarmino dela Rama', '', 'Yana dela Rama', '', '', 'Petty Cash Custodian', 'Juliana Kate Villarmino dela Rama', 'Juliana Kate Villarmino dela Rama', '2026-03-03', '', '', '', 'rejected', NULL, 5, NULL, 'no', '2026-03-03 01:45:36', '2026-03-03 01:46:09'),
(2, 4, 'PCV-0010-2026-03-0001', '2026-03-03', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Juliana Kate Villarmino dela Rama', 'BUGO', '40-001-030-0010', '[\"Lorem Ipsum is simply dummy text of the printing and typesetting industry\"]', '[\"2000\"]', 'Juliana Kate Villarmino dela Rama', '', 'Yana dela Rama', '', '', 'Petty Cash Custodian', 'Juliana Kate Villarmino dela Rama', 'Juliana Kate Villarmino dela Rama', '2026-03-03', '2000', '1888', '112.00', 'liquidated', 5, NULL, NULL, NULL, '2026-03-03 01:46:30', '2026-03-03 01:50:21'),
(3, 4, 'PCV-0010-2026-03-0002', '2026-03-03', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Juliana Kate Villarmino dela Rama', 'Bugo, CDO', '40-001-030-0010', '[\"for the event\"]', '[\"25000\"]', 'Juliana Kate Villarmino dela Rama', '', 'Yana dela Rama', '', '', 'Petty Cash Custodian', 'Juliana Kate Villarmino dela Rama', 'Juliana Kate Villarmino dela Rama', '2026-03-03', '2000', '500', '1500.00', 'liquidated', 5, NULL, NULL, NULL, '2026-03-03 08:13:21', '2026-03-05 01:29:03'),
(4, 4, 'PCV-0010-2026-03-0003', '2026-03-05', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Juliana Kate Villarmino dela Rama', 'Cagayan de Oro City', '40-001-030-0010', '[\"Emergency purchase of office supplies (e.g., 5 reams A4 paper, ink cartridges) for official use.\"]', '[\"2500\"]', 'Juliana Kate Villarmino dela Rama', '', 'Yana dela Rama', '', 'Alanisah Macagaan', 'Budget Head', 'Juliana Kate Villarmino dela Rama', 'Juliana Kate Villarmino dela Rama', '2026-03-05', '', '', '', 'approved', 5, NULL, NULL, NULL, '2026-03-05 01:24:00', '2026-03-05 01:25:34'),
(5, 3, 'PENDING-2026-00005', '2026-03-05', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Pardise Mimbantas', 'patag gusa cdo', '40-001-030-0010', '[\"to finish the project next week\"]', '[\"9000\"]', 'Pardise Mimbantas', '', 'Peter Zyle ansdre', '', '', 'Petty Cash Custodian', 'Pardise Mimbantas', 'Pardise Mimbantas', '2026-03-05', '', '', '', 'pending', NULL, NULL, NULL, NULL, '2026-03-05 11:08:59', '2026-03-05 11:08:59'),
(6, 5, 'PENDING-2026-00006', '2026-03-05', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Pardise Mimbantas', 'Lorem ipsom', '40-001-030-0010', '[\"Testing the head request\"]', '[\"100\"]', 'Pardise Mimbantas', '', 'Zyle Andre', '', '', 'Petty Cash Custodian', 'Pardise Mimbantas', 'Pardise Mimbantas', '2026-03-05', '', '', '', 'pending', NULL, NULL, NULL, NULL, '2026-03-05 13:15:28', '2026-03-05 13:15:28'),
(7, 5, 'PENDING-2026-00007', '2026-03-05', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Pardise Mimbantas', 'gusa patag cdo', '40-001-030-0010', '[\"Testing as a Head 1\"]', '[\"900\"]', 'Pardise Mimbantas', '', 'Peter Yana', '', '', 'Petty Cash Custodian', 'Pardise Mimbantas', 'Pardise Mimbantas', '2026-03-05', '', '', '', 'pending', NULL, NULL, NULL, NULL, '2026-03-05 13:48:22', '2026-03-05 13:48:22'),
(8, 5, 'PENDING-2026-00008', '2026-03-05', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Pardise Mimbantas', 'cogon', '40-001-030-0010', '[\"Testing as a Head 2\"]', '[\"902\"]', 'Pardise Mimbantas', '', 'Peter Zyle', '', '', 'Petty Cash Custodian', 'Pardise Mimbantas', 'Pardise Mimbantas', '2026-03-05', '', '', '', 'pending', NULL, NULL, NULL, NULL, '2026-03-05 13:51:07', '2026-03-05 13:51:07'),
(9, 5, 'PENDING-2026-00009', '2026-03-05', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Pardise Mimbantas', 'patag barra', '40-001-030-0010', '[\"Teasting as a Head 4\"]', '[\"2222\"]', 'Pardise Mimbantas', '', 'Padsfe', '', '', 'Petty Cash Custodian', 'Pardise Mimbantas', 'Pardise Mimbantas', '2026-03-05', '', '', '', 'pending', NULL, NULL, NULL, NULL, '2026-03-05 14:07:12', '2026-03-05 14:07:12'),
(10, 6, 'PENDING-2026-00010', '2026-03-05', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Janice Beating', 'paaprapdj', '40-001-030-0010', '[\"Testing as a Head 5\"]', '[\"23231\"]', 'Janice Beating', '', 'kdkdfj', '', '', 'Petty Cash Custodian', 'Janice Beating', 'Janice Beating', '2026-03-05', '', '', '', 'pending', NULL, NULL, NULL, NULL, '2026-03-05 14:36:36', '2026-03-05 14:36:36'),
(11, 7, 'PENDING-2026-00011', '2026-03-06', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Jermelyn Dacula', 'nazareth cdo', '40-001-030-0010', '[\"Testing as a HR Head 1\"]', '[\"1000\"]', 'Jermelyn Dacula', '', 'Peter Dave Pete', '', '', 'Petty Cash Custodian', 'Jermelyn Dacula', 'Jermelyn Dacula', '2026-03-06', '', '', '', 'pending', NULL, NULL, NULL, NULL, '2026-03-06 04:12:57', '2026-03-06 04:12:57'),
(12, 7, 'PCV-0010-2026-03-0004', '2026-03-06', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Jermelyn Dacula', 'Testing as HR Head 123', '40-001-030-0010', '[\"Testing as HR Head 123\"]', '[\"9876\"]', 'Jermelyn Dacula', '', 'Testing as HR Head 123', '', 'Alanisah Macagaan', 'Budget Head', 'Jermelyn Dacula', 'Jermelyn Dacula', '2026-03-06', '', '', '', 'approved', 5, NULL, NULL, NULL, '2026-03-06 07:38:37', '2026-03-06 07:39:58'),
(13, 7, 'PCV-0010-2026-03-0005', '2026-03-06', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Jermelyn Dacula', 'Testing as HR Head 1234', '40-001-030-0010', '[\"Testing as HR Head 1234\"]', '[\"9898\"]', 'Jermelyn Dacula', '', 'Testing as HR Head 1234', '', 'Alanisah Macagaan', 'Budget Head', 'Jermelyn Dacula', 'Jermelyn Dacula', '2026-03-06', '', '', '', 'approved', 5, NULL, NULL, NULL, '2026-03-06 07:43:14', '2026-03-06 07:43:27'),
(14, 7, 'PCV-0010-2026-03-0006', '2026-03-06', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Jermelyn Dacula', 'Testing as HR Head 12345', '40-001-030-0010', '[\"Testing as HR Head 12345\"]', '[\"2728\"]', 'Jermelyn Dacula', '', 'Testing as HR Head 12345', '', 'Alanisah Macagaan', 'Budget Head', 'Jermelyn Dacula', 'Jermelyn Dacula', '2026-03-06', '2728', '2000', '728.00', 'liquidated', 5, NULL, NULL, NULL, '2026-03-06 07:47:41', '2026-03-06 07:49:09'),
(15, 7, 'PCV-0010-2026-03-0007', '2026-03-06', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Jermelyn Dacula', 'Testing as HR Head 123456', '40-001-030-0010', '[\"Testing as HR Head 123456\"]', '[\"5473\"]', 'Jermelyn Dacula', '', 'Testing as HR Head 123456', '', 'Alanisah Macagaan', 'Budget Head', 'Jermelyn Dacula', 'Jermelyn Dacula', '2026-03-06', '5473', '5000', '473.00', 'liquidated', 5, NULL, NULL, NULL, '2026-03-06 07:55:21', '2026-03-06 07:56:01'),
(16, 5, 'PCV-0010-2026-03-0008', '2026-03-12', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'Pardise Mimbantas', 'Testing 123', '40-001-030-0010', '[\"Testing 123\"]', '[\"231\"]', 'Pardise Mimbantas', '', 'Testing 123', '', 'Alanisah Macagaan', 'Budget Head', 'Pardise Mimbantas', 'Pardise Mimbantas', '2026-03-12', '321', '123', '198.00', 'liquidated', 5, NULL, NULL, NULL, '2026-03-12 07:53:31', '2026-03-12 07:55:14'),
(17, 3, 'PENDING-2026-00017', '2026-03-17', 'DEPARTMENT OF MIGRANT WORKERS - REGION X', 'Regular Agency Fund', 'Budget', 'employee peter employee', 'Testing 12345', '40-001-030-0010', '[\"Testing 12345\"]', '[\"123\"]', 'employee peter employee', '', 'Testing 12345', '', '', 'Petty Cash Custodian', 'employee peter employee', 'employee peter employee', '2026-03-17', '', '', '', 'pending', NULL, NULL, NULL, NULL, '2026-03-17 06:12:10', '2026-03-17 06:12:10');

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
-- Table structure for table `conpca_documents`
--

CREATE TABLE `conpca_documents` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `employee_name` varchar(255) NOT NULL,
  `employee_position` varchar(255) NOT NULL,
  `issued_date` date NOT NULL,
  `signatory_name` varchar(255) NOT NULL,
  `signatory_position` varchar(255) NOT NULL,
  `issued_place` varchar(255) NOT NULL,
  `status` enum('pending','approved','rejected','completed') NOT NULL DEFAULT 'pending',
  `approved_by_id` bigint(20) UNSIGNED DEFAULT NULL,
  `rejected_by_id` bigint(20) UNSIGNED DEFAULT NULL,
  `approval_notes` text DEFAULT NULL,
  `rejection_reason` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `conpca_documents`
--

INSERT INTO `conpca_documents` (`id`, `user_id`, `employee_name`, `employee_position`, `issued_date`, `signatory_name`, `signatory_position`, `issued_place`, `status`, `approved_by_id`, `rejected_by_id`, `approval_notes`, `rejection_reason`, `created_at`, `updated_at`) VALUES
(1, 4, 'Juliana Kate dela Rama', 'Assistant Aide', '2026-03-02', 'Accounting Accounting', 'Accountant III', 'Cagayan de Oro City', 'pending', NULL, NULL, NULL, NULL, '2026-03-02 05:31:32', '2026-03-02 05:31:32'),
(2, 4, 'Juliana Kate dela Rama', 'Assistant Aide', '2026-03-02', 'Accounting Accounting', 'Accountant III', 'Cagayan de Oro City', 'pending', NULL, NULL, NULL, NULL, '2026-03-02 05:32:45', '2026-03-02 05:32:45'),
(3, 4, 'Juliana Kate dela Rama', 'Assistant Aide', '2026-03-02', 'Accounting Accounting', 'Accountant III', 'Cagayan de Oro City', 'pending', NULL, NULL, NULL, NULL, '2026-03-02 05:33:20', '2026-03-02 05:33:20'),
(4, 4, 'Juliana Kate dela Rama', 'Assistant Aide', '2026-03-02', 'Accounting Accounting', 'Accountant III', 'Cagayan de Oro City', 'pending', NULL, NULL, NULL, NULL, '2026-03-02 05:35:36', '2026-03-02 05:35:36'),
(5, 4, 'Juliana Kate dela Rama', 'Assistant Aide', '2026-03-02', 'Accounting Accounting', 'Accountant III', 'Cagayan de Oro City', 'pending', NULL, NULL, NULL, NULL, '2026-03-02 05:36:59', '2026-03-02 05:36:59'),
(6, 4, 'Juliana Kate dela Rama', 'Assistant Aide', '2026-03-02', 'Accounting Accounting', 'Accountant III', 'Cagayan de Oro City', 'pending', NULL, NULL, NULL, NULL, '2026-03-02 05:43:42', '2026-03-02 05:43:42'),
(7, 4, 'Juliana Kate dela Rama', 'Assistant Aide', '2026-03-02', 'Accounting Accounting', 'Accountant III', 'Cagayan de Oro City', 'pending', NULL, NULL, NULL, NULL, '2026-03-02 05:43:57', '2026-03-02 05:43:57'),
(9, 4, 'Juliana Kate dela Rama', 'Assistant Aide', '2026-03-02', '', '', 'Cagayan de Oro City', 'pending', NULL, NULL, NULL, NULL, '2026-03-02 06:35:54', '2026-03-02 06:35:54'),
(10, 4, 'Juliana Kate dela Rama', 'Assistant Aide', '2026-03-02', '', '', 'Cagayan de Oro City', 'pending', NULL, NULL, NULL, NULL, '2026-03-02 06:36:47', '2026-03-02 06:36:47'),
(11, 4, 'Juliana Kate dela Rama', 'Assistant Aide', '2026-03-02', '', '', 'Cagayan de Oro City', 'pending', NULL, NULL, NULL, NULL, '2026-03-02 06:38:51', '2026-03-02 06:38:51'),
(12, 4, 'Juliana Kate dela Rama', 'Assistant Aide', '2026-03-02', '', '', 'Cagayan de Oro City', 'pending', NULL, NULL, NULL, NULL, '2026-03-02 06:39:47', '2026-03-02 06:39:47'),
(13, 4, 'Juliana Kate dela Rama', 'Assistant Aide', '2026-03-02', '', '', 'Cagayan de Oro City', 'approved', 4, NULL, NULL, NULL, '2026-03-02 06:41:57', '2026-03-03 09:02:34'),
(14, 5, 'Pardise Mimbantas', 'BAC Chairperson', '2026-03-05', '', '', 'Cagayan de Oro City', 'pending', NULL, NULL, NULL, NULL, '2026-03-05 14:19:04', '2026-03-05 14:19:04'),
(15, 7, 'Jermelyn Dacula', 'Assistant Secretary', '2026-03-06', '', '', 'Cagayan de Oro City', 'pending', NULL, NULL, NULL, NULL, '2026-03-06 04:14:24', '2026-03-06 04:14:24'),
(16, 3, 'employee peter employee IV', 'BAC Chairperson', '2026-03-25', '', '', 'Cagayan de Oro City', 'rejected', NULL, 4, NULL, 'Test Email 5', '2026-03-25 15:18:19', '2026-03-25 16:35:30'),
(17, 1, 'Peter Dave Galang Corpuz Sr', 'Assistant Secretary', '2026-03-25', 'Janice Beating', 'BAC Chairperson', 'Cagayan de Oro City', 'approved', 4, NULL, NULL, NULL, '2026-03-25 16:31:34', '2026-03-25 16:31:43'),
(18, 1, 'Peter Dave Galang Corpuz Sr', 'Assistant Secretary', '2026-03-25', '', '', 'Cagayan de Oro City', 'rejected', NULL, 4, NULL, 'Test Email 9', '2026-03-25 17:01:10', '2026-03-25 17:03:14');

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
(2, 'Accountant', 'Lorem Ipsum', '2026-02-10 06:10:02', '2026-04-14 02:38:17'),
(3, 'Regional Director', NULL, '2026-02-10 06:11:45', '2026-02-10 06:11:45'),
(4, 'BAC Chairperson', NULL, '2026-02-10 06:21:53', '2026-02-10 06:21:53'),
(5, 'Assistant Secretary', NULL, '2026-02-26 05:08:43', '2026-02-26 05:08:43'),
(6, 'Budget Officer II', NULL, '2026-03-03 12:52:53', '2026-03-03 12:52:53');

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
  `suffix` varchar(20) DEFAULT NULL,
  `dob` date NOT NULL,
  `place_of_birth` varchar(255) DEFAULT NULL,
  `contact` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `e_signature` varchar(255) DEFAULT NULL,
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

INSERT INTO `employees` (`id`, `first_name`, `middle_name`, `last_name`, `suffix`, `dob`, `place_of_birth`, `contact`, `email`, `e_signature`, `designation_id`, `password`, `profile_image`, `is_online`, `last_activity`, `created_at`, `updated_at`) VALUES
(1, 'Peter Dave', 'Galang', 'Corpuz', 'Sr', '1990-05-15', NULL, '09171234567', 'itshardtonameyou@gmail.com', NULL, 5, '$2y$12$fi/D9RLgSaye5dPdDRJvI.Wl43MPPYJRzaS6z7SX061hnO/MGw2ES', NULL, 1, '2026-04-14 02:56:05', '2026-02-01 22:02:24', '2026-04-14 02:56:00'),
(2, 'Jeah Base', 'Ferarris', 'Calumba', NULL, '1995-01-04', 'Patag, CDO', '09123456789', 'jeah@gmail.com', NULL, 1, '$2y$12$lSwdAIYwjLg9kA8dtRkezOt/UUSP2xh8wEYSihD4ijuv/kMZn3fMu', NULL, 0, '2026-03-04 06:03:51', '2026-02-03 01:53:50', '2026-02-03 01:53:50'),
(4, 'Juliana Kate', 'Villarmino', 'dela Rama', NULL, '2003-07-17', 'CDO', '123456789', 'juls@gmail.com', NULL, 2, '$2y$12$bo66tRvSUDrzwyym6SBFwOfEMZVoX1ZzZCKDpcQm3dXoWytVHD86i', 'uploads/emp_1772193987_69a188c3c65a7.jpg', 0, '2026-03-06 05:39:20', '2026-02-26 05:20:31', '2026-02-26 05:20:31'),
(5, 'Pardise', NULL, 'Mimbantas', NULL, '2026-03-05', NULL, '123456789', 'pardise@gmail.com', NULL, NULL, '$2y$12$t3dubDz9JS3FFigHnEPW8uqjJlNSi/klPzPqi2KKPI13giumLP4x2', NULL, 0, NULL, '2026-03-05 11:06:15', '2026-03-05 11:06:15'),
(6, 'Janice', NULL, 'Beating', NULL, '2026-03-05', NULL, '123123123', 'accounting@gmail.com', NULL, NULL, '$2y$12$7BcZrtH6mXsz8ilA58G76.56i.RJfsidvRGYUm8RokVD2bsxFNkj.', 'uploads/head_1770173194_6982b30a9b26e.png', 0, NULL, '2026-03-05 14:36:11', '2026-03-05 14:36:11'),
(7, 'Jermelyn', NULL, 'Dacula', NULL, '2026-03-06', NULL, '0', 'jermelyn@gmail.com', NULL, NULL, '$2y$12$7/ii4SWb2ZzqoUqaYET8s.bKtlCN0sqLI/tPVCCJQ/P7pV1eKGRGW', 'uploads/head_1770015327_69804a5f6022b.png', 0, NULL, '2026-03-06 04:12:57', '2026-03-06 04:12:57'),
(8, 'Alanisah', NULL, 'Macagaan', NULL, '2026-03-06', NULL, '0', 'alanisah@gmail.com', NULL, NULL, '$2y$12$TD4CIpHfHmUIKkPZmB91ke7ktdGm.XVNIt3BQK9UyUPSxrHu4/K7C', NULL, 0, NULL, '2026-03-06 08:02:54', '2026-03-06 08:02:54');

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
  `middle_name` varchar(50) DEFAULT NULL,
  `last_name` varchar(255) NOT NULL,
  `suffix` varchar(20) DEFAULT NULL,
  `dob` date DEFAULT NULL,
  `place_of_birth` varchar(255) DEFAULT NULL,
  `department` enum('Human Resources','Records','Budget','Accounting','Supplies','Procurement') NOT NULL,
  `designation_id` bigint(20) UNSIGNED DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `contact` varchar(255) NOT NULL DEFAULT '',
  `profile_image` varchar(255) DEFAULT NULL,
  `is_online` tinyint(1) NOT NULL DEFAULT 0,
  `last_activity` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `heads`
--

INSERT INTO `heads` (`id`, `first_name`, `middle_name`, `last_name`, `suffix`, `dob`, `place_of_birth`, `department`, `designation_id`, `email`, `password`, `contact`, `profile_image`, `is_online`, `last_activity`, `created_at`, `updated_at`) VALUES
(1, 'Jermelyn', 'Dave', 'Dacula', 'II', NULL, NULL, 'Human Resources', NULL, 'jermelyn@gmail.com', '$2y$12$7/ii4SWb2ZzqoUqaYET8s.bKtlCN0sqLI/tPVCCJQ/P7pV1eKGRGW', '90912323', 'uploads/head_1770015327_69804a5f6022b.png', 0, '2026-03-25 15:04:10', '2026-02-01 22:02:24', '2026-02-01 22:02:24'),
(2, 'Nashimah', NULL, 'Guro', NULL, NULL, NULL, 'Records', NULL, 'nash@gmail.com', '$2y$12$NdvjqgcTd/Oq./3XUWIPHuXZSb7BX9crF17IAn58IIJ6mjytUPEJW', '0', NULL, 0, '2026-02-04 06:45:18', '2026-02-02 08:54:00', NULL),
(3, 'Pardise', 'Dave', 'Mimbantas', 'II', '1996-05-17', 'Puerto', 'Procurement', NULL, 'pardise@gmail.com', '$2y$12$t3dubDz9JS3FFigHnEPW8uqjJlNSi/klPzPqi2KKPI13giumLP4x2', '', 'uploads/head_1773721619_69b8d813cd998.JPEG', 0, '2026-03-25 15:06:14', '2026-02-03 06:40:12', NULL),
(4, 'Janice', NULL, 'Beating', NULL, NULL, NULL, 'Accounting', 4, 'zyleandre@gmail.com', '$2y$12$rDWEHFao19NBqntrlEFKEuv2m9ybhRLW8q6q44Sc39YDTQtnM752S', '123123123', 'uploads/head_1770173194_6982b30a9b26e.png', 1, '2026-03-25 15:10:46', '2026-02-04 02:23:19', '2026-03-25 15:10:27'),
(5, 'Alanisah', NULL, 'Macagaan', NULL, NULL, NULL, 'Budget', 1, 'alanisah@gmail.com', '$2y$12$TD4CIpHfHmUIKkPZmB91ke7ktdGm.XVNIt3BQK9UyUPSxrHu4/K7C', '128319', NULL, 0, '2026-03-12 07:47:02', '2026-02-04 02:27:00', NULL),
(6, 'Nel', NULL, 'Marie', NULL, NULL, NULL, 'Supplies', NULL, '2076776@g.cu.edu.ph', '$2y$12$v5nuuAHMTykCYD1WdQpzGuDLWolBTmAA704TJ2DVdUwOSY9fEqX9.', '0', NULL, 0, '2026-02-04 02:50:19', '2026-02-04 02:27:34', NULL),
(7, 'supplies', NULL, 'supplies', NULL, NULL, NULL, 'Supplies', NULL, 'supplies@gmail.com', '$2y$12$KZLCYvxTW5lwFy/GnuffC.9plWhRfwtEBAFQd5zV7S7gusC7wWtOa', '0', NULL, 0, '2026-02-26 07:54:02', '2026-02-10 00:48:36', NULL),
(8, 'budget', NULL, 'budget', NULL, NULL, NULL, 'Budget', NULL, 'budget@gmail.com', '$2y$12$ZioIwxcHBofR6anXSwwa/us6PRGUKz9f96E/3LFwsF0tyg4Smxx8S', '0', NULL, 1, '2026-02-23 12:24:30', '2026-02-10 00:55:33', NULL),
(9, 'procurement', NULL, 'pr', NULL, NULL, NULL, 'Procurement', NULL, 'pr@sample.com', '$2y$12$3qGng1KdlHYdNKF8l3fbVO30BvrBTCoFm7m112nwDzZmspbPbED8u', '0', NULL, 1, '2026-02-11 06:35:04', '2026-02-11 06:34:51', NULL);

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

--
-- Dumping data for table `jobs`
--

INSERT INTO `jobs` (`id`, `queue`, `payload`, `attempts`, `reserved_at`, `available_at`, `created_at`) VALUES
(82, 'default', '{\"uuid\":\"a7728a84-fabc-4c45-b5f1-d85fa6aaa4ea\",\"displayName\":\"App\\\\Mail\\\\PasswordChangedAlert\",\"job\":\"Illuminate\\\\Queue\\\\CallQueuedHandler@call\",\"maxTries\":null,\"maxExceptions\":null,\"failOnTimeout\":false,\"backoff\":null,\"timeout\":null,\"retryUntil\":null,\"data\":{\"commandName\":\"Illuminate\\\\Mail\\\\SendQueuedMailable\",\"command\":\"O:34:\\\"Illuminate\\\\Mail\\\\SendQueuedMailable\\\":17:{s:8:\\\"mailable\\\";O:29:\\\"App\\\\Mail\\\\PasswordChangedAlert\\\":4:{s:8:\\\"userName\\\";s:17:\\\"Peter Dave Corpuz\\\";s:9:\\\"changedAt\\\";s:23:\\\"March 26, 2026 11:31 AM\\\";s:2:\\\"to\\\";a:1:{i:0;a:2:{s:4:\\\"name\\\";N;s:7:\\\"address\\\";s:26:\\\"itshardtonameyou@gmail.com\\\";}}s:6:\\\"mailer\\\";s:4:\\\"smtp\\\";}s:5:\\\"tries\\\";N;s:7:\\\"timeout\\\";N;s:13:\\\"maxExceptions\\\";N;s:17:\\\"shouldBeEncrypted\\\";b:0;s:10:\\\"connection\\\";N;s:5:\\\"queue\\\";N;s:12:\\\"messageGroup\\\";N;s:12:\\\"deduplicator\\\";N;s:5:\\\"delay\\\";N;s:11:\\\"afterCommit\\\";N;s:10:\\\"middleware\\\";a:0:{}s:7:\\\"chained\\\";a:0:{}s:15:\\\"chainConnection\\\";N;s:10:\\\"chainQueue\\\";N;s:19:\\\"chainCatchCallbacks\\\";N;s:3:\\\"job\\\";N;}\",\"batchId\":null},\"createdAt\":1774495907,\"delay\":null}', 0, NULL, 1774495907, 1774495907);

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
(32, '2026_02_18_000000_drop_e_signature_from_employees', 19),
(33, '2026_02_24_000001_add_decline_reason_to_requests_table', 20),
(34, '2026_02_24_000001_add_e_signature_to_employees_table', 21),
(35, '2026_02_25_133156_create_purchase_requests_table', 22),
(36, '2026_02_25_000001_create_accounting_documents_table', 23),
(37, '2026_02_26_120000_create_conpca_documents_table', 24),
(38, '2026_03_12_120000_add_suffix_to_heads_and_employees_tables', 25),
(39, '2026_03_12_130000_add_middle_name_to_heads_table', 26),
(40, '2026_03_17_120500_change_heads_contact_to_string', 27),
(41, '2026_03_17_123000_add_dob_to_heads_table', 28),
(42, '2026_03_17_124500_add_place_of_birth_to_heads_table', 29),
(43, '2026_03_24_120000_add_middle_name_to_admins_table', 30);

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
(100, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 25, 1, '2026-02-10 07:08:34', '2026-02-24 05:42:06'),
(101, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 25, 1, '2026-02-10 07:08:34', '2026-02-23 12:24:34'),
(102, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 26, 1, '2026-02-10 07:10:34', '2026-02-24 05:42:06'),
(103, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 26, 1, '2026-02-10 07:10:34', '2026-02-23 12:24:34'),
(104, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 27, 1, '2026-02-10 07:12:48', '2026-02-24 05:42:06'),
(105, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 27, 1, '2026-02-10 07:12:48', '2026-02-10 07:36:20'),
(106, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 28, 1, '2026-02-10 07:13:09', '2026-02-23 03:57:12'),
(107, 'employee', 3, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0028', 27, 1, '2026-02-10 07:36:28', '2026-02-10 07:37:31'),
(108, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0028', 27, 1, '2026-02-10 07:38:07', '2026-02-24 05:42:06'),
(109, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0028', 27, 1, '2026-02-10 07:38:07', '2026-02-23 12:24:34'),
(110, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 28, 1, '2026-02-10 07:49:03', '2026-02-24 05:42:06'),
(111, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 28, 1, '2026-02-10 07:49:03', '2026-02-23 12:24:34'),
(112, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0029', 28, 1, '2026-02-10 07:49:12', '2026-02-10 08:13:22'),
(113, 'employee', 3, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0030', 26, 1, '2026-02-10 08:10:25', '2026-02-11 00:46:49'),
(114, 'employee', 3, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0031', 25, 1, '2026-02-10 08:12:42', '2026-02-11 00:46:26'),
(115, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0032', 23, 1, '2026-02-10 08:12:47', '2026-02-10 08:13:02'),
(116, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0029', 28, 1, '2026-02-10 08:14:54', '2026-02-24 05:42:06'),
(117, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0029', 28, 1, '2026-02-10 08:14:54', '2026-02-23 12:24:34'),
(118, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 29, 1, '2026-02-10 08:17:50', '2026-02-24 05:42:06'),
(119, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 29, 1, '2026-02-10 08:17:50', '2026-02-23 12:24:34'),
(120, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0033', 29, 1, '2026-02-10 08:18:58', '2026-02-10 08:34:41'),
(121, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 30, 1, '2026-02-10 08:19:29', '2026-02-24 05:42:06'),
(122, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 30, 1, '2026-02-10 08:19:29', '2026-02-23 12:24:34'),
(123, 'employee', 1, 'budget_request_rejected', 'PCV Rejected', 'Your PCV (Petty Cash Voucher) request has been rejected. You may still fill out Section II. Reason: Dili ako imong ka date ana na adlaw', 30, 1, '2026-02-10 08:19:49', '2026-02-10 08:20:01'),
(124, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0033', 29, 1, '2026-02-10 08:31:54', '2026-02-24 05:42:06'),
(125, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0033', 29, 1, '2026-02-10 08:31:54', '2026-02-23 12:24:34'),
(126, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 31, 1, '2026-02-10 08:35:25', '2026-02-24 05:42:06'),
(127, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 31, 1, '2026-02-10 08:35:25', '2026-02-10 08:35:43'),
(128, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0034', 31, 1, '2026-02-10 08:35:55', '2026-02-10 08:35:59'),
(129, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0031', 25, 1, '2026-02-11 00:46:43', '2026-02-24 05:42:06'),
(130, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0031', 25, 1, '2026-02-11 00:46:43', '2026-02-23 12:24:34'),
(131, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0030', 26, 1, '2026-02-11 00:47:12', '2026-02-24 05:42:06'),
(132, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0030', 26, 1, '2026-02-11 00:47:12', '2026-02-12 08:25:50'),
(133, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 29, 1, '2026-02-11 00:48:35', '2026-02-23 03:57:12'),
(134, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 30, 1, '2026-02-11 00:48:54', '2026-02-23 03:57:12'),
(135, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 13, 1, '2026-02-11 06:36:25', '2026-02-24 08:23:19'),
(136, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 13, 1, '2026-02-11 06:36:25', '2026-02-11 06:37:59'),
(137, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 13, 0, '2026-02-11 06:36:25', '2026-02-11 06:36:25'),
(138, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 13, 1, '2026-02-11 06:36:25', '2026-02-23 03:06:51'),
(139, 'employee', 3, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-012) has been approved.', 13, 1, '2026-02-11 06:36:40', '2026-02-11 07:09:56'),
(140, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 14, 1, '2026-02-11 07:20:04', '2026-02-24 08:23:19'),
(141, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 14, 0, '2026-02-11 07:20:04', '2026-02-11 07:20:04'),
(142, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 14, 0, '2026-02-11 07:20:04', '2026-02-11 07:20:04'),
(143, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 14, 1, '2026-02-11 07:20:04', '2026-02-23 03:06:49'),
(144, 'employee', 3, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-013) has been approved.', 14, 1, '2026-02-11 07:20:14', '2026-02-11 07:20:22'),
(145, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-02-007)', 7, 1, '2026-02-11 08:16:52', '2026-02-24 08:23:19'),
(146, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-02-007)', 7, 0, '2026-02-11 08:16:52', '2026-02-11 08:16:52'),
(147, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-02-007)', 7, 1, '2026-02-11 08:16:52', '2026-02-23 03:06:52'),
(148, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-02-007)', 7, 1, '2026-02-11 08:16:52', '2026-02-11 08:19:27'),
(149, 'employee', 3, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined.', 30, 1, '2026-02-12 00:55:11', '2026-03-17 06:08:19'),
(150, 'employee', 3, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined.', 29, 1, '2026-02-12 00:59:58', '2026-03-17 06:08:19'),
(151, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0006) has been approved.', 28, 1, '2026-02-12 01:06:24', '2026-03-17 06:08:19'),
(152, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0007) has been approved.', 27, 1, '2026-02-12 01:06:34', '2026-03-17 06:08:19'),
(153, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0008) has been approved.', 26, 1, '2026-02-12 01:06:54', '2026-03-17 06:08:19'),
(154, 'employee', 3, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined. Reason: Already submited...', 25, 1, '2026-02-12 02:49:06', '2026-02-12 03:52:12'),
(155, 'employee', 3, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined. Reason: duplicate ted...', 24, 1, '2026-02-12 02:55:33', '2026-02-12 03:52:23'),
(156, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 31, 1, '2026-02-12 05:33:34', '2026-02-12 05:34:14'),
(157, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 32, 1, '2026-02-12 07:07:11', '2026-02-12 07:08:07'),
(158, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0009) has been approved.', 32, 1, '2026-02-12 07:08:25', '2026-02-12 07:09:55'),
(159, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 33, 1, '2026-02-12 07:26:13', '2026-02-23 03:57:12'),
(160, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0010) has been approved.', 33, 1, '2026-02-12 07:31:30', '2026-03-17 06:08:19'),
(161, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 34, 1, '2026-02-12 07:38:01', '2026-02-23 03:57:12'),
(162, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0011) has been approved.', 34, 1, '2026-02-12 07:38:38', '2026-02-21 15:03:24'),
(163, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 35, 1, '2026-02-12 08:23:41', '2026-02-23 03:57:12'),
(164, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 32, 1, '2026-02-21 15:07:50', '2026-02-24 05:42:06'),
(165, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 32, 1, '2026-02-21 15:07:50', '2026-02-21 15:22:01'),
(166, 'employee', 3, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0035', 32, 1, '2026-02-21 15:22:03', '2026-03-17 06:08:19'),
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
(237, 'employee', 1, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0001) has been approved.', 1, 1, '2026-02-23 08:07:43', '2026-02-23 08:07:53'),
(238, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 33, 1, '2026-02-23 12:38:06', '2026-02-24 05:42:06'),
(239, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 33, 0, '2026-02-23 12:38:06', '2026-02-23 12:38:06'),
(240, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new request.', 2, 1, '2026-02-24 05:41:56', '2026-02-24 05:42:39'),
(241, 'employee', 1, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0002) has been approved.', 2, 1, '2026-02-24 05:42:43', '2026-02-24 05:54:11'),
(242, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0004', 2, 1, '2026-02-24 05:53:58', '2026-02-24 05:59:59'),
(243, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 4, 1, '2026-02-24 06:00:24', '2026-02-25 06:44:32'),
(244, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 4, 0, '2026-02-24 06:00:24', '2026-02-24 06:00:24'),
(245, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0005', 4, 1, '2026-02-24 06:00:34', '2026-02-24 07:34:48'),
(246, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 5, 1, '2026-02-24 06:08:32', '2026-02-25 06:44:32'),
(247, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 5, 0, '2026-02-24 06:08:32', '2026-02-24 06:08:32'),
(248, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0006', 5, 1, '2026-02-24 06:08:43', '2026-02-24 07:33:11'),
(249, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 3, 1, '2026-02-24 06:25:15', '2026-02-24 06:25:24'),
(250, 'employee', 1, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0003) has been approved.', 3, 1, '2026-02-24 06:25:27', '2026-02-24 06:45:48'),
(251, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 6, 1, '2026-02-24 06:46:01', '2026-02-25 06:44:32'),
(252, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 6, 0, '2026-02-24 06:46:01', '2026-02-24 06:46:01'),
(253, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 4, 1, '2026-02-24 06:46:15', '2026-03-06 03:58:55'),
(254, 'employee', 1, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0004) has been approved.', 4, 1, '2026-02-24 06:46:35', '2026-02-24 06:57:33'),
(255, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 5, 1, '2026-02-24 06:57:48', '2026-03-06 03:58:55'),
(256, 'employee', 1, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0005) has been approved.', 5, 1, '2026-02-24 06:57:59', '2026-02-24 07:41:32'),
(257, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 7, 1, '2026-02-24 07:46:24', '2026-02-25 06:44:32'),
(258, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 7, 0, '2026-02-24 07:46:24', '2026-02-24 07:46:24');
INSERT INTO `notifications` (`id`, `recipient_role`, `recipient_id`, `type`, `title`, `message`, `related_request_id`, `is_read`, `created_at`, `updated_at`) VALUES
(259, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0008', 7, 1, '2026-02-24 07:47:03', '2026-02-25 12:48:49'),
(260, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0008', 7, 1, '2026-02-24 07:47:43', '2026-02-25 06:44:32'),
(261, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0008', 7, 0, '2026-02-24 07:47:43', '2026-02-24 07:47:43'),
(262, 'head', 6, 'supplies_request', 'New RIS Request', 'New RIS (Requisition and Issue Slip) request submitted', 1, 0, '2026-02-24 07:49:13', '2026-02-24 07:49:13'),
(263, 'head', 7, 'supplies_request', 'New RIS Request', 'New RIS (Requisition and Issue Slip) request submitted', 1, 1, '2026-02-24 07:49:13', '2026-02-24 07:49:38'),
(264, 'employee', 1, 'supplies_approved', 'RIS Approved', 'Your RIS (Requisition and Issue Slip) has been approved. RIS No: 2026-00001', 1, 1, '2026-02-24 07:50:12', '2026-02-26 01:05:08'),
(265, 'head', 4, 'accounting_document', 'New COAF Submitted', 'A new Certificate of Availability of Funds has been submitted.', 5, 1, '2026-02-24 08:00:17', '2026-02-24 08:07:55'),
(266, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 15, 1, '2026-02-24 08:22:50', '2026-02-24 08:23:21'),
(267, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 15, 0, '2026-02-24 08:22:50', '2026-02-24 08:22:50'),
(268, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 15, 0, '2026-02-24 08:22:50', '2026-02-24 08:22:50'),
(269, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 15, 0, '2026-02-24 08:22:50', '2026-02-24 08:22:50'),
(270, 'employee', 1, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-014) has been approved.', 15, 1, '2026-02-24 08:23:30', '2026-02-24 08:23:38'),
(271, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 8, 1, '2026-02-24 08:31:43', '2026-02-24 08:32:41'),
(272, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 8, 0, '2026-02-24 08:31:43', '2026-02-24 08:31:43'),
(273, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0009', 8, 1, '2026-02-24 08:33:03', '2026-02-25 12:48:34'),
(274, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0009', 8, 1, '2026-02-24 08:33:37', '2026-02-25 06:44:32'),
(275, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0009', 8, 0, '2026-02-24 08:33:37', '2026-02-24 08:33:37'),
(276, 'head', 6, 'supplies_request', 'New RIS Request', 'New RIS (Requisition and Issue Slip) request submitted', 2, 0, '2026-02-24 08:36:42', '2026-02-24 08:36:42'),
(277, 'head', 7, 'supplies_request', 'New RIS Request', 'New RIS (Requisition and Issue Slip) request submitted', 2, 1, '2026-02-24 08:36:42', '2026-02-25 01:14:16'),
(278, 'employee', 1, 'supplies_approved', 'RIS Approved', 'Your RIS (Requisition and Issue Slip) has been approved. RIS No: 2026-00002', 2, 1, '2026-02-24 08:39:53', '2026-02-25 03:22:18'),
(279, 'head', 4, 'accounting_document', 'New COAF Submitted', 'A new Certificate of Availability of Funds has been submitted.', 6, 1, '2026-02-24 08:51:00', '2026-02-25 12:26:29'),
(280, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 16, 1, '2026-02-25 00:14:17', '2026-02-25 00:15:01'),
(281, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 16, 0, '2026-02-25 00:14:17', '2026-02-25 00:14:17'),
(282, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 16, 0, '2026-02-25 00:14:17', '2026-02-25 00:14:17'),
(283, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 16, 1, '2026-02-25 00:14:17', '2026-02-25 01:14:07'),
(284, 'employee', 1, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-015) has been approved.', 16, 1, '2026-02-25 00:15:06', '2026-02-25 04:29:39'),
(285, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 9, 1, '2026-02-25 01:09:00', '2026-02-25 06:44:32'),
(286, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 9, 0, '2026-02-25 01:09:00', '2026-02-25 01:09:00'),
(287, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 10, 1, '2026-02-25 01:12:40', '2026-02-25 06:44:32'),
(288, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 10, 0, '2026-02-25 01:12:40', '2026-02-25 01:12:40'),
(289, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 11, 1, '2026-02-25 01:12:56', '2026-02-25 06:44:32'),
(290, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 11, 0, '2026-02-25 01:12:56', '2026-02-25 01:12:56'),
(291, 'head', 6, 'supplies_request', 'New RIS Request', 'New RIS (Requisition and Issue Slip) request submitted', 3, 0, '2026-02-25 01:14:56', '2026-02-25 01:14:56'),
(292, 'head', 7, 'supplies_request', 'New RIS Request', 'New RIS (Requisition and Issue Slip) request submitted', 3, 1, '2026-02-25 01:14:56', '2026-02-25 02:43:27'),
(293, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 12, 1, '2026-02-25 03:22:27', '2026-02-25 06:44:32'),
(294, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 12, 0, '2026-02-25 03:22:27', '2026-02-25 03:22:27'),
(295, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 6, 1, '2026-02-25 03:25:09', '2026-02-25 03:26:15'),
(296, 'head', 1, 'request_submitted', 'New Request Submitted', 'Peter Dave Corpuz submitted a new HR Request request to Human Resources', 7, 1, '2026-02-25 03:54:29', '2026-03-06 03:58:55'),
(297, 'employee', 1, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 7, 1, '2026-02-25 03:54:29', '2026-02-25 05:34:31'),
(298, 'employee', 1, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0006) has been approved.', 6, 1, '2026-02-25 03:54:49', '2026-02-26 01:07:51'),
(299, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 17, 1, '2026-02-25 04:33:53', '2026-02-25 04:34:10'),
(300, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 17, 0, '2026-02-25 04:33:53', '2026-02-25 04:33:53'),
(301, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 17, 0, '2026-02-25 04:33:53', '2026-02-25 04:33:53'),
(302, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 17, 0, '2026-02-25 04:33:53', '2026-02-25 04:33:53'),
(303, 'employee', 1, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-016) has been approved.', 17, 1, '2026-02-25 04:37:09', '2026-02-26 01:07:50'),
(304, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 18, 1, '2026-02-25 05:32:56', '2026-02-25 05:33:12'),
(305, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 18, 0, '2026-02-25 05:32:56', '2026-02-25 05:32:56'),
(306, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 18, 0, '2026-02-25 05:32:56', '2026-02-25 05:32:56'),
(307, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 18, 1, '2026-02-25 05:32:56', '2026-02-25 06:44:02'),
(308, 'employee', 1, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-017) has been approved.', 18, 1, '2026-02-25 05:33:15', '2026-02-26 00:50:35'),
(309, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 13, 1, '2026-02-25 06:43:37', '2026-02-25 06:44:33'),
(310, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 13, 0, '2026-02-25 06:43:37', '2026-02-25 06:43:37'),
(311, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0014', 13, 1, '2026-02-25 06:44:38', '2026-03-01 21:13:03'),
(312, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 14, 1, '2026-02-25 07:59:58', '2026-03-03 01:18:28'),
(313, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 14, 0, '2026-02-25 07:59:58', '2026-02-25 07:59:58'),
(314, 'employee', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0015', 14, 1, '2026-02-25 08:01:16', '2026-03-01 23:44:49'),
(315, 'employee', 1, 'budget_request_rejected', 'PCV Rejected', 'Your PCV (Petty Cash Voucher) request has been rejected. You may still fill out Section II. Reason: gusto lng nko', 12, 1, '2026-02-25 08:43:31', '2026-03-01 04:44:22'),
(316, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 19, 1, '2026-02-25 08:46:53', '2026-02-25 08:47:47'),
(317, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 19, 0, '2026-02-25 08:46:53', '2026-02-25 08:46:53'),
(318, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 19, 0, '2026-02-25 08:46:53', '2026-02-25 08:46:53'),
(319, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 19, 0, '2026-02-25 08:46:53', '2026-02-25 08:46:53'),
(320, 'employee', 1, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-018) has been approved.', 19, 1, '2026-02-25 08:47:56', '2026-02-26 01:07:48'),
(321, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'Peter Dave Corpuz has submitted a Request for Quotation (RFQ-2026-02-008)', 8, 1, '2026-02-25 08:51:17', '2026-02-25 08:52:25'),
(322, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'Peter Dave Corpuz has submitted a Request for Quotation (RFQ-2026-02-008)', 8, 0, '2026-02-25 08:51:17', '2026-02-25 08:51:17'),
(323, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'Peter Dave Corpuz has submitted a Request for Quotation (RFQ-2026-02-008)', 8, 1, '2026-02-25 08:51:17', '2026-02-26 00:14:59'),
(324, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'Peter Dave Corpuz has submitted a Request for Quotation (RFQ-2026-02-008)', 8, 0, '2026-02-25 08:51:17', '2026-02-25 08:51:17'),
(325, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 20, 1, '2026-02-26 00:23:05', '2026-02-26 00:23:25'),
(326, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 20, 0, '2026-02-26 00:23:05', '2026-02-26 00:23:05'),
(327, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 20, 0, '2026-02-26 00:23:05', '2026-02-26 00:23:05'),
(328, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 20, 1, '2026-02-26 00:23:05', '2026-02-26 05:46:46'),
(329, 'employee', 1, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-019) has been approved.', 20, 1, '2026-02-26 00:50:01', '2026-02-26 01:49:21'),
(330, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 15, 1, '2026-02-26 02:07:11', '2026-02-26 02:07:36'),
(331, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 15, 0, '2026-02-26 02:07:11', '2026-02-26 02:07:11'),
(332, 'head', 1, 'request_submitted', 'New Request Submitted', 'Juliana Kate dela Rama submitted a new HR Request request to Human Resources', 8, 1, '2026-02-26 05:26:20', '2026-02-26 05:26:42'),
(333, 'employee', 4, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 8, 1, '2026-02-26 05:26:20', '2026-03-02 03:05:41'),
(334, 'head', 1, 'request_submitted', 'New Request Submitted', 'Juliana Kate dela Rama submitted a new HR Request request to Human Resources', 9, 1, '2026-02-26 05:30:25', '2026-03-06 03:58:55'),
(335, 'employee', 4, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 9, 1, '2026-02-26 05:30:25', '2026-03-02 03:05:41'),
(336, 'employee', 4, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-02-0007) has been approved.', 8, 1, '2026-02-26 05:30:44', '2026-03-02 03:05:41'),
(337, 'employee', 4, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined. Reason: no no no no no...', 9, 1, '2026-02-26 05:40:16', '2026-02-26 05:40:34'),
(338, 'employee', 4, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined.', 9, 1, '2026-02-26 05:40:16', '2026-03-02 03:05:41'),
(339, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 16, 1, '2026-02-26 05:43:32', '2026-03-03 01:18:28'),
(340, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 16, 0, '2026-02-26 05:43:32', '2026-02-26 05:43:32'),
(341, 'employee', 4, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-02-0017', 16, 1, '2026-02-26 05:43:53', '2026-03-02 08:17:54'),
(342, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 17, 1, '2026-02-26 05:44:49', '2026-03-03 01:18:28'),
(343, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 17, 0, '2026-02-26 05:44:49', '2026-02-26 05:44:49'),
(344, 'employee', 4, 'budget_request_rejected', 'PCV Rejected', 'Your PCV (Petty Cash Voucher) request has been rejected. You may still fill out Section II. Reason: no', 17, 1, '2026-02-26 05:44:59', '2026-02-26 05:45:04'),
(345, 'head', 6, 'supplies_request', 'New RIS Request', 'New RIS (Requisition and Issue Slip) request submitted', 4, 0, '2026-02-26 06:06:07', '2026-02-26 06:06:07'),
(346, 'head', 7, 'supplies_request', 'New RIS Request', 'New RIS (Requisition and Issue Slip) request submitted', 4, 0, '2026-02-26 06:06:07', '2026-02-26 06:06:07'),
(347, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 21, 1, '2026-02-26 07:51:42', '2026-02-26 07:52:08'),
(348, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 21, 0, '2026-02-26 07:51:42', '2026-02-26 07:51:42'),
(349, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 21, 0, '2026-02-26 07:51:42', '2026-02-26 07:51:42'),
(350, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 21, 0, '2026-02-26 07:51:42', '2026-02-26 07:51:42'),
(351, 'employee', 4, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-02-020) has been approved.', 21, 1, '2026-02-26 07:58:00', '2026-03-02 07:32:53'),
(352, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'Juliana Kate dela Rama has submitted a Request for Quotation (RFQ-2026-02-009)', 9, 1, '2026-02-26 08:07:22', '2026-02-26 08:07:30'),
(353, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'Juliana Kate dela Rama has submitted a Request for Quotation (RFQ-2026-02-009)', 9, 0, '2026-02-26 08:07:22', '2026-02-26 08:07:22'),
(354, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'Juliana Kate dela Rama has submitted a Request for Quotation (RFQ-2026-02-009)', 9, 0, '2026-02-26 08:07:22', '2026-02-26 08:07:22'),
(355, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'Juliana Kate dela Rama has submitted a Request for Quotation (RFQ-2026-02-009)', 9, 0, '2026-02-26 08:07:22', '2026-02-26 08:07:22'),
(356, 'head', 1, 'request_submitted', 'New Request Submitted', 'Juliana Kate dela Rama submitted a new HR Request request to Human Resources', 10, 1, '2026-03-02 03:05:30', '2026-03-06 03:58:55'),
(357, 'employee', 4, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 10, 1, '2026-03-02 03:05:30', '2026-03-02 03:05:41'),
(358, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 18, 1, '2026-03-02 03:57:38', '2026-03-03 01:18:28'),
(359, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 18, 0, '2026-03-02 03:57:38', '2026-03-02 03:57:38'),
(360, 'head', 4, 'coaf_submitted', 'New COAF Request', 'A new Certificate of Availability of Funds (COAF) has been submitted for review.', 19, 1, '2026-03-02 04:31:19', '2026-03-02 04:54:56'),
(361, 'head', 4, 'coaf_submitted', 'New COAF Request', 'A new Certificate of Availability of Funds (COAF) has been submitted for review.', 20, 1, '2026-03-02 04:33:13', '2026-03-02 04:54:56'),
(362, 'head', 4, 'cnpca_submitted', 'New CNPCA Request', 'A new Certification of No Pending Cash Advance (CNPCA) has been submitted for review.', 3, 1, '2026-03-02 04:33:23', '2026-03-02 04:54:56'),
(363, 'head', 4, 'cnpca_submitted', 'New CNPCA Request', 'A new Certification of No Pending Cash Advance (CNPCA) has been submitted for review.', 4, 1, '2026-03-02 04:37:20', '2026-03-02 04:54:56'),
(364, 'head', 4, 'cnpca_submitted', 'New CNPCA Request', 'A new Certification of No Pending Cash Advance (CNPCA) has been submitted for review.', 5, 1, '2026-03-02 04:38:50', '2026-03-02 04:54:56'),
(365, 'head', 4, 'coaf_submitted', 'New COAF Request', 'A new Certificate of Availability of Funds (COAF) has been submitted for review.', 21, 1, '2026-03-02 04:38:59', '2026-03-02 04:54:56'),
(366, 'head', 4, 'coaf_submitted', 'New COAF Request', 'A new Certificate of Availability of Funds (COAF) has been submitted for review.', 22, 1, '2026-03-02 04:41:05', '2026-03-02 04:54:56'),
(367, 'head', 4, 'cnpca_submitted', 'New CNPCA Request', 'A new Certification of No Pending Cash Advance (CNPCA) has been submitted for review.', 6, 1, '2026-03-02 04:41:13', '2026-03-02 04:54:56'),
(368, 'head', 4, 'cnpca_submitted', 'New CNPCA Request', 'A new Certification of No Pending Cash Advance (CNPCA) has been submitted for review.', 7, 1, '2026-03-02 04:45:20', '2026-03-02 04:54:56'),
(369, 'head', 4, 'coaf_submitted', 'New COAF Request', 'A new Certificate of Availability of Funds (COAF) has been submitted for review.', 23, 1, '2026-03-02 04:45:29', '2026-03-02 04:54:56'),
(370, 'head', 4, 'coaf_submitted', 'New COAF Request', 'A new Certificate of Availability of Funds (COAF) has been submitted for review.', 24, 1, '2026-03-02 04:48:29', '2026-03-02 04:54:56'),
(371, 'head', 4, 'cnpca_submitted', 'New CNPCA Request', 'A new Certification of No Pending Cash Advance (CNPCA) has been submitted for review.', 8, 1, '2026-03-02 04:54:06', '2026-03-02 04:54:56'),
(372, 'head', 4, 'coaf_submitted', 'New COAF Request', 'A new Certificate of Availability of Funds (COAF) has been submitted for review.', 25, 1, '2026-03-02 04:54:15', '2026-03-02 04:54:56'),
(373, 'head', 4, 'cnpca_submitted', 'New CNPCA Request', 'A new Certification of No Pending Cash Advance (CNPCA) has been submitted for review.', 9, 1, '2026-03-02 04:54:46', '2026-03-02 04:54:56'),
(374, 'head', 4, 'cnpca_submitted', 'New CNPCA Request', 'A new Certification of No Pending Cash Advance (CNPCA) has been submitted for review.', 1, 1, '2026-03-02 04:57:29', '2026-03-02 06:45:32'),
(375, 'head', 4, 'cnpca_submitted', 'New CNPCA Request', 'A new Certification of No Pending Cash Advance (CNPCA) has been submitted for review.', 2, 1, '2026-03-02 04:59:07', '2026-03-02 06:45:32'),
(376, 'head', 1, 'request_submitted', 'New Request Submitted', 'Juliana Kate dela Rama submitted a new HR Request request to Human Resources', 11, 1, '2026-03-02 04:59:45', '2026-03-06 03:58:55'),
(377, 'employee', 4, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 11, 1, '2026-03-02 04:59:45', '2026-03-03 01:28:34'),
(378, 'head', 1, 'request_submitted', 'New Request Submitted', 'Juliana Kate dela Rama submitted a new HR Request request to Human Resources', 12, 1, '2026-03-02 05:00:09', '2026-03-06 03:58:55'),
(379, 'employee', 4, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 12, 1, '2026-03-02 05:00:09', '2026-03-03 01:28:34'),
(380, 'head', 4, 'cnpca_submitted', 'New CNPCA Request', 'A new Certification of No Pending Cash Advance (CNPCA) has been submitted for review.', 3, 1, '2026-03-02 05:03:41', '2026-03-02 06:45:32'),
(381, 'head', 4, 'cnpca_submitted', 'New CNPCA Request', 'A new Certification of No Pending Cash Advance (CNPCA) has been submitted for review.', 4, 1, '2026-03-02 05:09:30', '2026-03-02 06:45:32'),
(382, 'head', 4, 'coaf_submitted', 'New COAF Request', 'A new Certificate of Availability of Funds (COAF) has been submitted for review.', 1, 1, '2026-03-02 05:09:48', '2026-03-02 06:45:32'),
(383, 'head', 4, 'cnpca_submitted', 'New CNPCA Request', 'A new Certification of No Pending Cash Advance (CNPCA) has been submitted for review.', 5, 1, '2026-03-02 05:14:06', '2026-03-02 06:45:32'),
(384, 'head', 4, 'coaf_submitted', 'New COAF Request', 'A new Certificate of Availability of Funds (COAF) has been submitted for review.', 2, 1, '2026-03-02 05:14:18', '2026-03-02 06:45:32'),
(385, 'head', 4, 'cnpca_submitted', 'New CNPCA Request', 'A new Certification of No Pending Cash Advance (CNPCA) has been submitted for review.', 6, 1, '2026-03-02 05:19:34', '2026-03-02 06:45:32'),
(386, 'head', 4, 'coaf_submitted', 'New COAF Request', 'A new Certificate of Availability of Funds (COAF) has been submitted for review.', 3, 1, '2026-03-02 05:19:44', '2026-03-02 06:48:54'),
(387, 'head', 4, 'cnpca_submitted', 'New CNPCA Request', 'A new Certification of No Pending Cash Advance (CNPCA) has been submitted for review.', 7, 1, '2026-03-02 05:21:42', '2026-03-02 06:45:32'),
(388, 'head', 4, 'cnpca_submitted', 'New CNPCA Request', 'A new Certification of No Pending Cash Advance (CNPCA) has been submitted for review.', 8, 1, '2026-03-02 05:25:33', '2026-03-02 05:54:15'),
(389, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 22, 1, '2026-03-02 06:57:54', '2026-03-02 08:39:28'),
(390, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 22, 0, '2026-03-02 06:57:54', '2026-03-02 06:57:54'),
(391, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 22, 0, '2026-03-02 06:57:54', '2026-03-02 06:57:54'),
(392, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 22, 0, '2026-03-02 06:57:54', '2026-03-02 06:57:54'),
(393, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0017', 16, 1, '2026-03-02 06:59:15', '2026-03-03 01:18:28'),
(394, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-02-0017', 16, 0, '2026-03-02 06:59:15', '2026-03-02 06:59:15'),
(395, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 19, 1, '2026-03-02 08:11:59', '2026-03-02 08:13:55'),
(396, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 19, 0, '2026-03-02 08:11:59', '2026-03-02 08:11:59'),
(397, 'employee', 4, 'budget_request_rejected', 'PCV Rejected', 'Your PCV (Petty Cash Voucher) request has been rejected. You may still fill out Section II. Reason: wlaa', 19, 1, '2026-03-02 08:14:49', '2026-03-02 08:15:12'),
(398, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 20, 1, '2026-03-02 08:16:02', '2026-03-03 01:18:28'),
(399, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 20, 0, '2026-03-02 08:16:02', '2026-03-02 08:16:02'),
(400, 'employee', 4, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0021', 20, 1, '2026-03-02 08:16:18', '2026-03-03 01:25:56'),
(401, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-03-0021', 20, 1, '2026-03-02 08:16:56', '2026-03-03 01:21:36'),
(402, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-03-0021', 20, 0, '2026-03-02 08:16:56', '2026-03-02 08:16:56'),
(403, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 21, 1, '2026-03-02 08:18:35', '2026-03-03 01:21:27'),
(404, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 21, 0, '2026-03-02 08:18:35', '2026-03-02 08:18:35'),
(405, 'employee', 4, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0022', 21, 1, '2026-03-02 08:18:53', '2026-03-02 08:19:01'),
(406, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-03-0022', 21, 1, '2026-03-02 08:19:48', '2026-03-03 01:21:23'),
(407, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-03-0022', 21, 0, '2026-03-02 08:19:48', '2026-03-02 08:19:48'),
(408, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 22, 1, '2026-03-02 08:20:45', '2026-03-03 01:21:32'),
(409, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 22, 0, '2026-03-02 08:20:45', '2026-03-02 08:20:45'),
(410, 'employee', 4, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0023', 22, 1, '2026-03-02 08:21:28', '2026-03-03 01:25:48'),
(411, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 23, 1, '2026-03-02 08:28:32', '2026-03-02 08:38:09'),
(412, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 23, 0, '2026-03-02 08:28:32', '2026-03-02 08:28:32'),
(413, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 23, 0, '2026-03-02 08:28:32', '2026-03-02 08:28:32'),
(414, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 23, 0, '2026-03-02 08:28:32', '2026-03-02 08:28:32'),
(415, 'employee', 4, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-001) has been approved.', 23, 1, '2026-03-02 08:37:09', '2026-03-03 01:28:34'),
(416, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 24, 1, '2026-03-02 08:38:48', '2026-03-02 08:39:18'),
(417, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 24, 0, '2026-03-02 08:38:48', '2026-03-02 08:38:48'),
(418, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 24, 0, '2026-03-02 08:38:48', '2026-03-02 08:38:48'),
(419, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 24, 0, '2026-03-02 08:38:48', '2026-03-02 08:38:48'),
(420, 'employee', 4, 'rfq_approved', 'RFQ Approved', 'Your Request for Quotation (RFQ-2026-02-009) has been approved by Pardise Mimbantas', 9, 1, '2026-03-02 08:41:43', '2026-03-02 08:42:18'),
(421, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 1, 1, '2026-03-03 01:32:16', '2026-03-03 01:36:41'),
(422, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 1, 0, '2026-03-03 01:32:16', '2026-03-03 01:32:16'),
(423, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 2, 1, '2026-03-03 01:33:14', '2026-03-03 01:40:33'),
(424, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 2, 0, '2026-03-03 01:33:14', '2026-03-03 01:33:14'),
(425, 'employee', 4, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0003', 1, 1, '2026-03-03 01:36:56', '2026-03-03 01:40:15'),
(426, 'employee', 4, 'budget_request_rejected', 'PCV Rejected', 'Your PCV (Petty Cash Voucher) request has been rejected. You may still fill out Section II. Reason: no', 2, 1, '2026-03-03 01:38:23', '2026-03-03 01:40:22'),
(427, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 1, 1, '2026-03-03 01:45:36', '2026-03-03 01:45:53'),
(428, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 1, 0, '2026-03-03 01:45:36', '2026-03-03 01:45:36'),
(429, 'employee', 4, 'budget_request_rejected', 'PCV Rejected', 'Your PCV (Petty Cash Voucher) request has been rejected. You may still fill out Section II. Reason: no', 1, 1, '2026-03-03 01:46:09', '2026-03-03 01:47:07'),
(430, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 2, 1, '2026-03-03 01:46:30', '2026-03-03 01:46:40'),
(431, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 2, 0, '2026-03-03 01:46:30', '2026-03-03 01:46:30'),
(432, 'employee', 4, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0001', 2, 1, '2026-03-03 01:46:43', '2026-03-03 01:50:07'),
(433, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-03-0001', 2, 1, '2026-03-03 01:50:21', '2026-03-03 06:42:38'),
(434, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-03-0001', 2, 0, '2026-03-03 01:50:21', '2026-03-03 01:50:21'),
(435, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 1, 1, '2026-03-03 02:44:44', '2026-03-03 02:44:54'),
(436, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 1, 0, '2026-03-03 02:44:44', '2026-03-03 02:44:44'),
(437, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 1, 0, '2026-03-03 02:44:44', '2026-03-03 02:44:44'),
(438, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 1, 0, '2026-03-03 02:44:44', '2026-03-03 02:44:44'),
(439, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 1, 1, '2026-03-03 03:02:10', '2026-03-03 03:09:54'),
(440, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 1, 0, '2026-03-03 03:02:10', '2026-03-03 03:02:10'),
(441, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 1, 0, '2026-03-03 03:02:10', '2026-03-03 03:02:10'),
(442, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 1, 0, '2026-03-03 03:02:10', '2026-03-03 03:02:10'),
(443, 'employee', 4, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-001) has been approved.', 1, 1, '2026-03-03 03:10:04', '2026-03-03 05:15:39'),
(444, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 2, 1, '2026-03-03 03:11:05', '2026-03-03 03:21:11'),
(445, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 2, 0, '2026-03-03 03:11:05', '2026-03-03 03:11:05'),
(446, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 2, 0, '2026-03-03 03:11:05', '2026-03-03 03:11:05'),
(447, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 2, 0, '2026-03-03 03:11:05', '2026-03-03 03:11:05'),
(448, 'employee', 4, 'procurement_request_rejected', 'Procurement Request Rejected', 'Your procurement request has been rejected. Reason: no too many', 2, 1, '2026-03-03 03:11:33', '2026-03-03 05:36:50'),
(449, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 3, 1, '2026-03-03 03:21:39', '2026-03-03 06:40:29'),
(450, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 3, 0, '2026-03-03 03:21:39', '2026-03-03 03:21:39'),
(451, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 3, 0, '2026-03-03 03:21:39', '2026-03-03 03:21:39'),
(452, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 3, 0, '2026-03-03 03:21:39', '2026-03-03 03:21:39'),
(453, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'Juliana Kate dela Rama has submitted a Request for Quotation (RFQ-2026-03-001)', 1, 1, '2026-03-03 03:24:05', '2026-03-03 06:40:42'),
(454, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'Juliana Kate dela Rama has submitted a Request for Quotation (RFQ-2026-03-001)', 1, 0, '2026-03-03 03:24:05', '2026-03-03 03:24:05'),
(455, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'Juliana Kate dela Rama has submitted a Request for Quotation (RFQ-2026-03-001)', 1, 0, '2026-03-03 03:24:05', '2026-03-03 03:24:05'),
(456, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'Juliana Kate dela Rama has submitted a Request for Quotation (RFQ-2026-03-001)', 1, 0, '2026-03-03 03:24:05', '2026-03-03 03:24:05'),
(457, 'employee', 4, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-002) has been approved.', 3, 1, '2026-03-03 04:55:06', '2026-03-03 05:15:32'),
(458, 'employee', 4, 'rfq_approved', 'RFQ Approved', 'Your Request for Quotation (RFQ-2026-03-001) has been approved by Pardise Mimbantas', 1, 1, '2026-03-03 05:26:28', '2026-03-03 05:26:37'),
(459, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 4, 1, '2026-03-03 06:13:34', '2026-03-03 06:40:37'),
(460, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 4, 0, '2026-03-03 06:13:34', '2026-03-03 06:13:34'),
(461, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 4, 0, '2026-03-03 06:13:34', '2026-03-03 06:13:34'),
(462, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 4, 0, '2026-03-03 06:13:34', '2026-03-03 06:13:34'),
(463, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 3, 1, '2026-03-03 08:13:21', '2026-03-03 08:13:55'),
(464, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 3, 0, '2026-03-03 08:13:21', '2026-03-03 08:13:21'),
(465, 'employee', 4, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0002', 3, 1, '2026-03-03 08:14:01', '2026-03-05 01:27:42'),
(466, 'employee', 4, 'accounting_approved', 'Accounting Document Approved', 'Your accounting document has been approved', 13, 1, '2026-03-03 09:02:34', '2026-03-05 06:17:38'),
(467, 'head', 1, 'request_submitted', 'New Request Submitted', 'Juliana Kate dela Rama submitted a new HR Request request to Human Resources', 13, 1, '2026-03-04 06:43:34', '2026-03-06 03:58:55'),
(468, 'employee', 4, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 13, 1, '2026-03-04 06:43:34', '2026-03-05 06:17:38'),
(469, 'employee', 4, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0001) has been approved.', 13, 1, '2026-03-04 06:44:08', '2026-03-05 06:17:38'),
(470, 'employee', 4, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0001) has been approved.', 13, 1, '2026-03-04 06:44:12', '2026-03-05 06:17:38'),
(471, 'employee', 4, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0001) has been approved.', 13, 1, '2026-03-04 06:44:17', '2026-03-05 06:17:38'),
(472, 'employee', 4, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0009) has been approved.', 12, 1, '2026-03-04 06:47:34', '2026-03-05 03:19:03'),
(473, 'head', 1, 'request_submitted', 'New Request Submitted', 'Juliana Kate dela Rama submitted a new HR Request request to Human Resources', 14, 1, '2026-03-04 07:01:49', '2026-03-06 03:58:55'),
(474, 'employee', 4, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 14, 1, '2026-03-04 07:01:49', '2026-03-05 06:17:38'),
(475, 'employee', 4, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0010) has been approved.', 14, 1, '2026-03-04 07:02:08', '2026-03-05 03:19:23'),
(476, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 4, 1, '2026-03-05 01:24:00', '2026-03-06 07:38:02'),
(477, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 4, 0, '2026-03-05 01:24:00', '2026-03-05 01:24:00'),
(478, 'employee', 4, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0003', 4, 1, '2026-03-05 01:25:34', '2026-03-05 03:19:28'),
(479, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-03-0002', 3, 1, '2026-03-05 01:29:03', '2026-03-06 07:38:02'),
(480, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-03-0002', 3, 0, '2026-03-05 01:29:03', '2026-03-05 01:29:03'),
(481, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 5, 1, '2026-03-05 06:14:40', '2026-03-05 13:21:36'),
(482, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 5, 0, '2026-03-05 06:14:40', '2026-03-05 06:14:40'),
(483, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 5, 0, '2026-03-05 06:14:40', '2026-03-05 06:14:40'),
(484, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 5, 0, '2026-03-05 06:14:40', '2026-03-05 06:14:40'),
(485, 'employee', 4, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-003) has been approved.', 5, 1, '2026-03-05 06:14:57', '2026-03-05 07:39:08'),
(486, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 6, 1, '2026-03-05 07:32:42', '2026-03-05 13:21:36'),
(487, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 6, 0, '2026-03-05 07:32:42', '2026-03-05 07:32:42'),
(488, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 6, 0, '2026-03-05 07:32:42', '2026-03-05 07:32:42'),
(489, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 6, 0, '2026-03-05 07:32:42', '2026-03-05 07:32:42'),
(490, 'employee', 4, 'procurement_request_rejected', 'Procurement Request Rejected', 'Your procurement request has been rejected. Reason: NO naay daghan stock', 6, 1, '2026-03-05 07:33:06', '2026-03-05 07:39:05'),
(491, 'head', 1, 'request_submitted', 'New Request Submitted', 'Pardise Mimbantas submitted a new HR Request request to Human Resources', 15, 1, '2026-03-05 11:06:15', '2026-03-05 11:06:36'),
(492, 'head', 3, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 15, 1, '2026-03-05 11:06:15', '2026-03-05 13:21:36'),
(493, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 5, 1, '2026-03-05 11:08:59', '2026-03-06 07:38:02'),
(494, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 5, 0, '2026-03-05 11:08:59', '2026-03-05 11:08:59'),
(495, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 6, 1, '2026-03-05 13:15:28', '2026-03-06 07:38:02'),
(496, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 6, 0, '2026-03-05 13:15:28', '2026-03-05 13:15:28'),
(497, 'employee', 5, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0011) has been approved.', 15, 0, '2026-03-05 13:23:03', '2026-03-05 13:23:03'),
(498, 'employee', 5, 'accounting_approved', 'Accounting Document Approved', 'Your accounting document has been approved', 6, 0, '2026-03-05 13:37:36', '2026-03-05 13:37:36'),
(499, 'employee', 3, 'accounting_rejected', 'Accounting Document Rejected', 'Your accounting document has been rejected', 5, 1, '2026-03-05 13:39:05', '2026-03-17 06:08:19'),
(500, 'employee', 5, 'accounting_rejected', 'Accounting Document Rejected', 'Your accounting document has been rejected', 7, 0, '2026-03-05 13:40:12', '2026-03-05 13:40:12'),
(501, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 7, 1, '2026-03-05 13:48:22', '2026-03-06 07:38:02'),
(502, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 7, 0, '2026-03-05 13:48:22', '2026-03-05 13:48:22'),
(503, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 8, 1, '2026-03-05 13:51:07', '2026-03-06 07:38:02'),
(504, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 8, 0, '2026-03-05 13:51:07', '2026-03-05 13:51:07'),
(505, 'head', 1, 'request_submitted', 'New Request Submitted', 'Pardise Mimbantas submitted a new HR Request request to Human Resources', 16, 1, '2026-03-05 13:53:04', '2026-03-06 03:58:55'),
(506, 'head', 3, 'request_submitted', 'Human Resources Request Submitted', 'Your human resources request has been submitted and is pending approval.', 16, 1, '2026-03-05 13:53:04', '2026-03-05 14:19:41'),
(507, 'head', 1, 'request_submitted', 'New Request Submitted', 'Pardise Mimbantas submitted a new HR Request request to Human Resources', 17, 1, '2026-03-05 14:06:49', '2026-03-06 03:58:55'),
(508, 'head', 3, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 17, 1, '2026-03-05 14:06:49', '2026-03-05 14:19:41'),
(509, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 9, 1, '2026-03-05 14:07:12', '2026-03-06 07:38:02'),
(510, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 9, 0, '2026-03-05 14:07:12', '2026-03-05 14:07:12'),
(511, 'head', 3, 'budget_request_submitted', 'Budget Request Submitted', 'Your PCV request has been submitted and is pending approval.', 9, 1, '2026-03-05 14:07:12', '2026-03-05 14:19:41'),
(512, 'head', 3, 'coaf_request_submitted', 'COAF Request Submitted', 'Your COAF request has been submitted and is pending approval.', 11, 1, '2026-03-05 14:07:32', '2026-03-05 14:19:41'),
(513, 'head', 3, 'conpca_request_submitted', 'CONPCA Request Submitted', 'Your CONPCA request has been submitted and is pending approval.', 14, 1, '2026-03-05 14:19:04', '2026-03-05 14:44:21'),
(514, 'head', 1, 'request_submitted', 'New Request Submitted', 'Janice Beating submitted a new HR Request request to Human Resources', 18, 1, '2026-03-05 14:36:11', '2026-03-06 03:58:55'),
(515, 'head', 4, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 18, 0, '2026-03-05 14:36:11', '2026-03-05 14:36:11'),
(516, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 10, 1, '2026-03-05 14:36:36', '2026-03-06 07:38:02'),
(517, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 10, 0, '2026-03-05 14:36:36', '2026-03-05 14:36:36'),
(518, 'head', 4, 'budget_request_submitted', 'Budget Request Submitted', 'Your PCV request has been submitted and is pending approval.', 10, 0, '2026-03-05 14:36:36', '2026-03-05 14:36:36'),
(519, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 7, 1, '2026-03-05 14:37:45', '2026-03-06 06:16:55'),
(520, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 7, 0, '2026-03-05 14:37:45', '2026-03-05 14:37:45'),
(521, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 7, 0, '2026-03-05 14:37:45', '2026-03-05 14:37:45'),
(522, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 7, 0, '2026-03-05 14:37:45', '2026-03-05 14:37:45');
INSERT INTO `notifications` (`id`, `recipient_role`, `recipient_id`, `type`, `title`, `message`, `related_request_id`, `is_read`, `created_at`, `updated_at`) VALUES
(523, 'head', 4, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 7, 1, '2026-03-05 14:37:45', '2026-03-05 14:44:01'),
(524, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 11, 1, '2026-03-06 04:12:57', '2026-03-06 07:37:48'),
(525, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 11, 0, '2026-03-06 04:12:57', '2026-03-06 04:12:57'),
(526, 'head', 1, 'budget_request_submitted', 'Budget Request Submitted', 'Your PCV request has been submitted and is pending approval.', 11, 1, '2026-03-06 04:12:57', '2026-03-06 04:16:45'),
(527, 'head', 1, 'coaf_request_submitted', 'COAF Request Submitted', 'Your COAF request has been submitted and is pending approval.', 12, 1, '2026-03-06 04:13:48', '2026-03-06 04:16:45'),
(528, 'head', 1, 'conpca_request_submitted', 'CONPCA Request Submitted', 'Your CONPCA request has been submitted and is pending approval.', 15, 1, '2026-03-06 04:14:24', '2026-03-06 04:16:45'),
(529, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 8, 1, '2026-03-06 04:15:14', '2026-03-06 06:16:55'),
(530, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 8, 0, '2026-03-06 04:15:14', '2026-03-06 04:15:14'),
(531, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 8, 0, '2026-03-06 04:15:14', '2026-03-06 04:15:14'),
(532, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 8, 0, '2026-03-06 04:15:14', '2026-03-06 04:15:14'),
(533, 'head', 1, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 8, 1, '2026-03-06 04:15:14', '2026-03-06 04:16:42'),
(534, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 9, 1, '2026-03-06 04:37:03', '2026-03-06 05:07:11'),
(535, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 9, 0, '2026-03-06 04:37:03', '2026-03-06 04:37:03'),
(536, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 9, 0, '2026-03-06 04:37:03', '2026-03-06 04:37:03'),
(537, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 9, 0, '2026-03-06 04:37:03', '2026-03-06 04:37:03'),
(538, 'head', 1, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 9, 1, '2026-03-06 04:37:03', '2026-03-06 05:09:40'),
(539, 'head', 1, 'request_submitted', 'New Request Submitted', 'Pardise Mimbantas submitted a new HR Request request to Human Resources', 19, 1, '2026-03-06 05:06:34', '2026-03-06 07:37:13'),
(540, 'head', 3, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 19, 1, '2026-03-06 05:06:34', '2026-03-06 06:16:55'),
(541, 'employee', 1, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-004) has been approved.', 9, 0, '2026-03-06 05:08:47', '2026-03-06 05:08:47'),
(542, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 10, 1, '2026-03-06 05:11:11', '2026-03-06 05:11:35'),
(543, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 10, 0, '2026-03-06 05:11:11', '2026-03-06 05:11:11'),
(544, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 10, 0, '2026-03-06 05:11:11', '2026-03-06 05:11:11'),
(545, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 10, 0, '2026-03-06 05:11:11', '2026-03-06 05:11:11'),
(546, 'head', 1, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 10, 1, '2026-03-06 05:11:11', '2026-03-06 05:11:59'),
(547, 'employee', 1, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-005) has been approved.', 10, 0, '2026-03-06 05:11:22', '2026-03-06 05:11:22'),
(548, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 11, 1, '2026-03-06 05:12:34', '2026-03-06 06:16:55'),
(549, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 11, 0, '2026-03-06 05:12:34', '2026-03-06 05:12:34'),
(550, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 11, 0, '2026-03-06 05:12:34', '2026-03-06 05:12:34'),
(551, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 11, 0, '2026-03-06 05:12:34', '2026-03-06 05:12:34'),
(552, 'head', 1, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 11, 1, '2026-03-06 05:12:34', '2026-03-06 07:37:22'),
(553, 'employee', 1, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-006) has been approved.', 11, 0, '2026-03-06 05:12:45', '2026-03-06 05:12:45'),
(554, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 12, 1, '2026-03-06 05:25:06', '2026-03-06 06:16:55'),
(555, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 12, 0, '2026-03-06 05:25:06', '2026-03-06 05:25:06'),
(556, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 12, 0, '2026-03-06 05:25:06', '2026-03-06 05:25:06'),
(557, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 12, 0, '2026-03-06 05:25:06', '2026-03-06 05:25:06'),
(558, 'employee', 4, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 12, 0, '2026-03-06 05:25:06', '2026-03-06 05:25:06'),
(559, 'employee', 4, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-007) has been approved.', 12, 1, '2026-03-06 05:25:20', '2026-03-06 05:39:36'),
(560, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 13, 1, '2026-03-06 05:38:01', '2026-03-06 06:16:55'),
(561, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 13, 0, '2026-03-06 05:38:01', '2026-03-06 05:38:01'),
(562, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 13, 0, '2026-03-06 05:38:01', '2026-03-06 05:38:01'),
(563, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 13, 0, '2026-03-06 05:38:01', '2026-03-06 05:38:01'),
(564, 'head', 1, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 13, 1, '2026-03-06 05:38:01', '2026-03-06 06:08:57'),
(565, 'employee', 7, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-008) has been approved.', 13, 0, '2026-03-06 05:38:11', '2026-03-06 05:38:11'),
(566, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'Juliana Kate dela Rama has submitted a Request for Quotation (RFQ-2026-03-002)', 2, 1, '2026-03-06 05:40:54', '2026-03-06 05:54:32'),
(567, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'Juliana Kate dela Rama has submitted a Request for Quotation (RFQ-2026-03-002)', 2, 0, '2026-03-06 05:40:54', '2026-03-06 05:40:54'),
(568, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'Juliana Kate dela Rama has submitted a Request for Quotation (RFQ-2026-03-002)', 2, 0, '2026-03-06 05:40:54', '2026-03-06 05:40:54'),
(569, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'Juliana Kate dela Rama has submitted a Request for Quotation (RFQ-2026-03-002)', 2, 0, '2026-03-06 05:40:54', '2026-03-06 05:40:54'),
(570, 'employee', 4, 'rfq_submitted', 'RFQ Submitted', 'Your Request for Quotation (RFQ-2026-03-002) has been submitted and is pending review.', 2, 0, '2026-03-06 05:40:54', '2026-03-06 05:40:54'),
(571, 'employee', 4, 'rfq_approved', 'RFQ Approved', 'Your Request for Quotation (RFQ-2026-03-002) has been approved by Pardise Mimbantas', 2, 1, '2026-03-06 05:41:08', '2026-03-06 05:54:54'),
(572, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 14, 1, '2026-03-06 05:56:51', '2026-03-06 06:16:55'),
(573, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 14, 0, '2026-03-06 05:56:51', '2026-03-06 05:56:51'),
(574, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 14, 0, '2026-03-06 05:56:51', '2026-03-06 05:56:51'),
(575, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 14, 0, '2026-03-06 05:56:51', '2026-03-06 05:56:51'),
(576, 'head', 1, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 14, 1, '2026-03-06 05:56:51', '2026-03-06 06:08:52'),
(577, 'employee', 7, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-009) has been approved.', 14, 0, '2026-03-06 05:57:00', '2026-03-06 05:57:00'),
(578, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'Jermelyn Dacula has submitted a Request for Quotation (RFQ-2026-03-003)', 3, 1, '2026-03-06 06:11:21', '2026-03-06 06:16:55'),
(579, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'Jermelyn Dacula has submitted a Request for Quotation (RFQ-2026-03-003)', 3, 0, '2026-03-06 06:11:21', '2026-03-06 06:11:21'),
(580, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'Jermelyn Dacula has submitted a Request for Quotation (RFQ-2026-03-003)', 3, 0, '2026-03-06 06:11:21', '2026-03-06 06:11:21'),
(581, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'Jermelyn Dacula has submitted a Request for Quotation (RFQ-2026-03-003)', 3, 0, '2026-03-06 06:11:21', '2026-03-06 06:11:21'),
(582, 'head', 1, 'rfq_submitted', 'RFQ Submitted', 'Your Request for Quotation (RFQ-2026-03-003) has been submitted and is pending review.', 3, 1, '2026-03-06 06:11:21', '2026-03-06 06:11:25'),
(583, 'employee', 1, 'procurement_request_rejected', 'Procurement Request Rejected', 'Your procurement request has been rejected. Reason: Testing Rejections', 8, 0, '2026-03-06 07:12:45', '2026-03-06 07:12:45'),
(584, 'employee', 7, 'rfq_rejected', 'RFQ Rejected', 'Your Request for Quotation (RFQ-2026-03-003) has been rejected by Pardise Mimbantas. Reason: Testing Rejection 1', 3, 0, '2026-03-06 07:15:02', '2026-03-06 07:15:02'),
(585, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 12, 1, '2026-03-06 07:38:37', '2026-03-06 07:39:25'),
(586, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 12, 0, '2026-03-06 07:38:37', '2026-03-06 07:38:37'),
(587, 'head', 1, 'budget_request_submitted', 'Budget Request Submitted', 'Your PCV request has been submitted and is pending approval.', 12, 1, '2026-03-06 07:38:37', '2026-03-06 07:38:44'),
(588, 'employee', 7, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0004', 12, 0, '2026-03-06 07:39:58', '2026-03-06 07:39:58'),
(589, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 13, 1, '2026-03-06 07:43:14', '2026-03-06 08:01:29'),
(590, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 13, 0, '2026-03-06 07:43:14', '2026-03-06 07:43:14'),
(591, 'head', 1, 'budget_request_submitted', 'Budget Request Submitted', 'Your PCV request has been submitted and is pending approval.', 13, 1, '2026-03-06 07:43:14', '2026-03-06 07:43:50'),
(592, 'employee', 7, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0005', 13, 0, '2026-03-06 07:43:27', '2026-03-06 07:43:27'),
(593, 'head', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0005', 13, 1, '2026-03-06 07:43:27', '2026-03-06 07:48:33'),
(594, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 14, 1, '2026-03-06 07:47:41', '2026-03-06 08:01:29'),
(595, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 14, 0, '2026-03-06 07:47:41', '2026-03-06 07:47:41'),
(596, 'head', 1, 'budget_request_submitted', 'Budget Request Submitted', 'Your PCV request has been submitted and is pending approval.', 14, 1, '2026-03-06 07:47:41', '2026-03-06 07:55:03'),
(597, 'employee', 7, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0006', 14, 0, '2026-03-06 07:48:04', '2026-03-06 07:48:04'),
(598, 'head', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0006', 14, 1, '2026-03-06 07:48:04', '2026-03-06 07:48:46'),
(599, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-03-0006', 14, 1, '2026-03-06 07:49:09', '2026-03-06 08:01:29'),
(600, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-03-0006', 14, 0, '2026-03-06 07:49:09', '2026-03-06 07:49:09'),
(601, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 15, 1, '2026-03-06 07:55:21', '2026-03-06 08:01:29'),
(602, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 15, 0, '2026-03-06 07:55:21', '2026-03-06 07:55:21'),
(603, 'head', 1, 'budget_request_submitted', 'Budget Request Submitted', 'Your PCV request has been submitted and is pending approval.', 15, 1, '2026-03-06 07:55:21', '2026-03-06 08:02:09'),
(604, 'employee', 7, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0007', 15, 0, '2026-03-06 07:55:38', '2026-03-06 07:55:38'),
(605, 'head', 1, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0007', 15, 1, '2026-03-06 07:55:38', '2026-03-06 07:55:43'),
(606, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-03-0007', 15, 1, '2026-03-06 07:56:01', '2026-03-06 08:01:30'),
(607, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-03-0007', 15, 0, '2026-03-06 07:56:01', '2026-03-06 07:56:01'),
(608, 'head', 1, 'request_submitted', 'New Request Submitted', 'Alanisah Macagaan submitted a new HR Request request to Human Resources', 20, 1, '2026-03-06 08:02:54', '2026-03-06 08:10:03'),
(609, 'head', 5, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 20, 1, '2026-03-06 08:02:54', '2026-03-06 08:10:08'),
(610, 'employee', 8, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0012) has been approved.', 20, 0, '2026-03-06 08:03:39', '2026-03-06 08:03:39'),
(611, 'head', 1, 'request_submitted', 'New Request Submitted', 'Alanisah Macagaan submitted a new HR Request request to Human Resources', 21, 1, '2026-03-06 08:07:04', '2026-03-06 08:10:03'),
(612, 'head', 5, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 21, 1, '2026-03-06 08:07:04', '2026-03-06 08:10:08'),
(613, 'employee', 8, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0013) has been approved.', 21, 0, '2026-03-06 08:07:17', '2026-03-06 08:07:17'),
(614, 'head', 5, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0013) has been approved.', 21, 1, '2026-03-06 08:07:17', '2026-03-06 08:07:24'),
(615, 'head', 1, 'request_submitted', 'New Request Submitted', 'Alanisah Macagaan submitted a new HR Request request to Human Resources', 22, 1, '2026-03-06 08:08:43', '2026-03-06 08:10:03'),
(616, 'head', 5, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 22, 1, '2026-03-06 08:08:43', '2026-03-06 08:10:08'),
(617, 'employee', 8, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0014) has been approved.', 22, 0, '2026-03-06 08:09:03', '2026-03-06 08:09:03'),
(618, 'head', 5, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0014) has been approved.', 22, 1, '2026-03-06 08:09:03', '2026-03-06 08:10:08'),
(619, 'head', 1, 'request_submitted', 'New Request Submitted', 'Alanisah Macagaan submitted a new HR Request request to Human Resources', 23, 1, '2026-03-06 08:09:20', '2026-03-06 08:10:03'),
(620, 'head', 5, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 23, 1, '2026-03-06 08:09:20', '2026-03-06 08:10:08'),
(621, 'employee', 8, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined. Reason: Testing as HR Head 1234567...', 23, 0, '2026-03-06 08:09:30', '2026-03-06 08:09:30'),
(622, 'head', 5, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined. Reason: Testing as HR Head 1234567...', 23, 1, '2026-03-06 08:09:30', '2026-03-06 08:10:08'),
(623, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 15, 1, '2026-03-06 08:13:50', '2026-03-12 02:24:18'),
(624, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 15, 0, '2026-03-06 08:13:50', '2026-03-06 08:13:50'),
(625, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 15, 0, '2026-03-06 08:13:50', '2026-03-06 08:13:50'),
(626, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 15, 0, '2026-03-06 08:13:50', '2026-03-06 08:13:50'),
(627, 'head', 5, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 15, 1, '2026-03-06 08:13:50', '2026-03-12 07:47:27'),
(628, 'employee', 8, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-010) has been approved.', 15, 0, '2026-03-06 08:14:08', '2026-03-06 08:14:08'),
(629, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 16, 1, '2026-03-06 08:18:52', '2026-03-12 02:24:18'),
(630, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 16, 0, '2026-03-06 08:18:52', '2026-03-06 08:18:52'),
(631, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 16, 0, '2026-03-06 08:18:52', '2026-03-06 08:18:52'),
(632, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 16, 0, '2026-03-06 08:18:52', '2026-03-06 08:18:52'),
(633, 'head', 5, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 16, 1, '2026-03-06 08:18:52', '2026-03-12 07:47:27'),
(634, 'employee', 8, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-011) has been approved.', 16, 0, '2026-03-06 08:19:07', '2026-03-06 08:19:07'),
(635, 'head', 5, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-011) has been approved.', 16, 1, '2026-03-06 08:19:07', '2026-03-12 07:47:27'),
(636, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'Alanisah Macagaan has submitted a Request for Quotation (RFQ-2026-03-004)', 4, 1, '2026-03-06 08:19:52', '2026-03-12 02:24:18'),
(637, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'Alanisah Macagaan has submitted a Request for Quotation (RFQ-2026-03-004)', 4, 0, '2026-03-06 08:19:52', '2026-03-06 08:19:52'),
(638, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'Alanisah Macagaan has submitted a Request for Quotation (RFQ-2026-03-004)', 4, 0, '2026-03-06 08:19:52', '2026-03-06 08:19:52'),
(639, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'Alanisah Macagaan has submitted a Request for Quotation (RFQ-2026-03-004)', 4, 0, '2026-03-06 08:19:52', '2026-03-06 08:19:52'),
(640, 'head', 5, 'rfq_submitted', 'RFQ Submitted', 'Your Request for Quotation (RFQ-2026-03-004) has been submitted and is pending review.', 4, 1, '2026-03-06 08:19:52', '2026-03-06 08:28:45'),
(641, 'employee', 8, 'rfq_approved', 'RFQ Approved', 'Your Request for Quotation (RFQ-2026-03-004) has been approved by Pardise Mimbantas', 4, 0, '2026-03-06 08:29:19', '2026-03-06 08:29:19'),
(642, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 17, 1, '2026-03-06 08:32:39', '2026-03-12 02:24:18'),
(643, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 17, 0, '2026-03-06 08:32:39', '2026-03-06 08:32:39'),
(644, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 17, 0, '2026-03-06 08:32:39', '2026-03-06 08:32:39'),
(645, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 17, 0, '2026-03-06 08:32:39', '2026-03-06 08:32:39'),
(646, 'head', 5, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 17, 1, '2026-03-06 08:32:39', '2026-03-12 07:47:27'),
(647, 'employee', 8, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-012) has been approved.', 17, 0, '2026-03-06 08:32:53', '2026-03-06 08:32:53'),
(648, 'head', 5, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-012) has been approved.', 17, 1, '2026-03-06 08:32:53', '2026-03-12 07:47:27'),
(649, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'Alanisah Macagaan has submitted a Request for Quotation (RFQ-2026-03-005)', 5, 1, '2026-03-06 08:34:09', '2026-03-12 02:24:18'),
(650, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'Alanisah Macagaan has submitted a Request for Quotation (RFQ-2026-03-005)', 5, 0, '2026-03-06 08:34:09', '2026-03-06 08:34:09'),
(651, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'Alanisah Macagaan has submitted a Request for Quotation (RFQ-2026-03-005)', 5, 0, '2026-03-06 08:34:09', '2026-03-06 08:34:09'),
(652, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'Alanisah Macagaan has submitted a Request for Quotation (RFQ-2026-03-005)', 5, 0, '2026-03-06 08:34:09', '2026-03-06 08:34:09'),
(653, 'head', 5, 'rfq_submitted', 'RFQ Submitted', 'Your Request for Quotation (RFQ-2026-03-005) has been submitted and is pending review.', 5, 1, '2026-03-06 08:34:09', '2026-03-06 08:34:22'),
(654, 'employee', 8, 'rfq_approved', 'RFQ Approved', 'Your Request for Quotation (RFQ-2026-03-005) has been approved by Pardise Mimbantas', 5, 0, '2026-03-06 08:35:03', '2026-03-06 08:35:03'),
(655, 'head', 5, 'rfq_approved', 'RFQ Approved', 'Your Request for Quotation (RFQ-2026-03-005) has been approved by Pardise Mimbantas', 5, 1, '2026-03-06 08:35:03', '2026-03-06 08:35:10'),
(656, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 18, 1, '2026-03-06 08:38:51', '2026-03-12 02:24:18'),
(657, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 18, 0, '2026-03-06 08:38:51', '2026-03-06 08:38:51'),
(658, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 18, 0, '2026-03-06 08:38:51', '2026-03-06 08:38:51'),
(659, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 18, 0, '2026-03-06 08:38:51', '2026-03-06 08:38:51'),
(660, 'head', 5, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 18, 1, '2026-03-06 08:38:51', '2026-03-12 07:47:27'),
(661, 'employee', 8, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-013) has been approved.', 18, 0, '2026-03-06 08:39:14', '2026-03-06 08:39:14'),
(662, 'head', 5, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-013) has been approved.', 18, 1, '2026-03-06 08:39:14', '2026-03-12 07:47:27'),
(663, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 19, 1, '2026-03-06 08:44:33', '2026-03-12 02:24:18'),
(664, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 19, 0, '2026-03-06 08:44:33', '2026-03-06 08:44:33'),
(665, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 19, 0, '2026-03-06 08:44:33', '2026-03-06 08:44:33'),
(666, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 19, 0, '2026-03-06 08:44:33', '2026-03-06 08:44:33'),
(667, 'head', 5, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 19, 1, '2026-03-06 08:44:33', '2026-03-12 07:47:27'),
(668, 'employee', 8, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-014) has been approved.', 19, 0, '2026-03-06 08:44:47', '2026-03-06 08:44:47'),
(669, 'head', 5, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-014) has been approved.', 19, 1, '2026-03-06 08:44:47', '2026-03-12 07:47:27'),
(670, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 20, 1, '2026-03-06 08:51:01', '2026-03-12 02:24:18'),
(671, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 20, 0, '2026-03-06 08:51:01', '2026-03-06 08:51:01'),
(672, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 20, 0, '2026-03-06 08:51:01', '2026-03-06 08:51:01'),
(673, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 20, 0, '2026-03-06 08:51:01', '2026-03-06 08:51:01'),
(674, 'head', 5, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 20, 1, '2026-03-06 08:51:01', '2026-03-12 07:47:27'),
(675, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 21, 1, '2026-03-12 06:08:07', '2026-03-12 07:44:19'),
(676, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 21, 0, '2026-03-12 06:08:07', '2026-03-12 06:08:07'),
(677, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 21, 0, '2026-03-12 06:08:07', '2026-03-12 06:08:07'),
(678, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 21, 0, '2026-03-12 06:08:07', '2026-03-12 06:08:07'),
(679, 'head', 1, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 21, 1, '2026-03-12 06:08:07', '2026-03-12 07:22:36'),
(680, 'employee', 7, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-015) has been approved.', 21, 0, '2026-03-12 06:08:30', '2026-03-12 06:08:30'),
(681, 'head', 1, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-015) has been approved.', 21, 1, '2026-03-12 06:08:30', '2026-03-12 06:39:38'),
(682, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'Jermelyn Dacula has submitted a Request for Quotation (RFQ-2026-03-006)', 6, 1, '2026-03-12 06:41:08', '2026-03-12 07:44:19'),
(683, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'Jermelyn Dacula has submitted a Request for Quotation (RFQ-2026-03-006)', 6, 0, '2026-03-12 06:41:08', '2026-03-12 06:41:08'),
(684, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'Jermelyn Dacula has submitted a Request for Quotation (RFQ-2026-03-006)', 6, 0, '2026-03-12 06:41:08', '2026-03-12 06:41:08'),
(685, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'Jermelyn Dacula has submitted a Request for Quotation (RFQ-2026-03-006)', 6, 0, '2026-03-12 06:41:08', '2026-03-12 06:41:08'),
(686, 'head', 1, 'rfq_submitted', 'RFQ Submitted', 'Your Request for Quotation (RFQ-2026-03-006) has been submitted and is pending review.', 6, 1, '2026-03-12 06:41:08', '2026-03-12 07:22:36'),
(687, 'employee', 7, 'rfq_approved', 'RFQ Approved', 'Your Request for Quotation (RFQ-2026-03-006) has been approved by Pardise Mimbantas', 6, 0, '2026-03-12 06:42:09', '2026-03-12 06:42:09'),
(688, 'head', 1, 'rfq_approved', 'RFQ Approved', 'Your Request for Quotation (RFQ-2026-03-006) has been approved by Pardise Mimbantas', 6, 1, '2026-03-12 06:42:09', '2026-03-12 07:22:36'),
(689, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 22, 1, '2026-03-12 06:54:11', '2026-03-12 07:44:19'),
(690, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 22, 0, '2026-03-12 06:54:11', '2026-03-12 06:54:11'),
(691, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 22, 0, '2026-03-12 06:54:11', '2026-03-12 06:54:11'),
(692, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 22, 0, '2026-03-12 06:54:11', '2026-03-12 06:54:11'),
(693, 'head', 1, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 22, 1, '2026-03-12 06:54:11', '2026-03-12 07:22:36'),
(694, 'employee', 7, 'procurement_request_rejected', 'Procurement Request Rejected', 'Your procurement request has been rejected. Reason: Testing 123', 22, 0, '2026-03-12 06:57:57', '2026-03-12 06:57:57'),
(695, 'head', 1, 'procurement_request_rejected', 'Procurement Request Rejected', 'Your procurement request has been rejected. Reason: Testing 123', 22, 1, '2026-03-12 06:57:57', '2026-03-12 07:22:36'),
(696, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 23, 1, '2026-03-12 07:12:17', '2026-03-12 07:44:19'),
(697, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 23, 0, '2026-03-12 07:12:17', '2026-03-12 07:12:17'),
(698, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 23, 0, '2026-03-12 07:12:17', '2026-03-12 07:12:17'),
(699, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 23, 0, '2026-03-12 07:12:17', '2026-03-12 07:12:17'),
(700, 'head', 1, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 23, 1, '2026-03-12 07:12:17', '2026-03-12 07:22:36'),
(701, 'employee', 7, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-016) has been approved.', 23, 0, '2026-03-12 07:42:30', '2026-03-12 07:42:30'),
(702, 'head', 1, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-016) has been approved.', 23, 1, '2026-03-12 07:42:30', '2026-03-12 07:44:24'),
(703, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'Jermelyn Dacula has submitted a Request for Quotation (RFQ-2026-03-007)', 7, 1, '2026-03-12 07:43:10', '2026-03-12 07:44:19'),
(704, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'Jermelyn Dacula has submitted a Request for Quotation (RFQ-2026-03-007)', 7, 0, '2026-03-12 07:43:10', '2026-03-12 07:43:10'),
(705, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'Jermelyn Dacula has submitted a Request for Quotation (RFQ-2026-03-007)', 7, 0, '2026-03-12 07:43:10', '2026-03-12 07:43:10'),
(706, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'Jermelyn Dacula has submitted a Request for Quotation (RFQ-2026-03-007)', 7, 0, '2026-03-12 07:43:10', '2026-03-12 07:43:10'),
(707, 'head', 1, 'rfq_submitted', 'RFQ Submitted', 'Your Request for Quotation (RFQ-2026-03-007) has been submitted and is pending review.', 7, 1, '2026-03-12 07:43:10', '2026-03-12 07:44:24'),
(708, 'employee', 7, 'rfq_rejected', 'RFQ Rejected', 'Your Request for Quotation (RFQ-2026-03-007) has been rejected by Pardise Mimbantas. Reason: Testing 1234', 7, 0, '2026-03-12 07:44:00', '2026-03-12 07:44:00'),
(709, 'head', 1, 'rfq_rejected', 'RFQ Rejected', 'Your Request for Quotation (RFQ-2026-03-007) has been rejected by Pardise Mimbantas. Reason: Testing 1234', 7, 1, '2026-03-12 07:44:00', '2026-03-12 07:44:24'),
(710, 'head', 1, 'request_submitted', 'New Request Submitted', 'Pardise Mimbantas submitted a new HR Request request to Human Resources', 24, 1, '2026-03-12 07:45:08', '2026-03-12 07:45:17'),
(711, 'head', 3, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 24, 1, '2026-03-12 07:45:08', '2026-03-12 07:47:42'),
(712, 'employee', 5, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0015) has been approved.', 24, 0, '2026-03-12 07:45:34', '2026-03-12 07:45:34'),
(713, 'head', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0015) has been approved.', 24, 1, '2026-03-12 07:45:34', '2026-03-12 07:45:39'),
(714, 'head', 1, 'request_submitted', 'New Request Submitted', 'Pardise Mimbantas submitted a new HR Request request to Human Resources', 25, 1, '2026-03-12 07:46:09', '2026-03-24 16:16:55'),
(715, 'head', 3, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 25, 1, '2026-03-12 07:46:09', '2026-03-12 07:47:42'),
(716, 'employee', 5, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined. Reason: Testing 123...', 25, 0, '2026-03-12 07:46:20', '2026-03-12 07:46:20'),
(717, 'head', 3, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined. Reason: Testing 123...', 25, 1, '2026-03-12 07:46:20', '2026-03-12 07:46:28'),
(718, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 24, 1, '2026-03-12 07:47:21', '2026-03-12 07:47:42'),
(719, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 24, 0, '2026-03-12 07:47:21', '2026-03-12 07:47:21'),
(720, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 24, 0, '2026-03-12 07:47:21', '2026-03-12 07:47:21'),
(721, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 24, 0, '2026-03-12 07:47:21', '2026-03-12 07:47:21'),
(722, 'head', 5, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 24, 1, '2026-03-12 07:47:21', '2026-03-12 07:47:27'),
(723, 'employee', 8, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-017) has been approved.', 24, 0, '2026-03-12 07:47:50', '2026-03-12 07:47:50'),
(724, 'head', 5, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-017) has been approved.', 24, 0, '2026-03-12 07:47:50', '2026-03-12 07:47:50'),
(725, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'Alanisah Macagaan has submitted a Request for Quotation (RFQ-2026-03-008)', 8, 1, '2026-03-12 07:51:35', '2026-03-24 17:19:47'),
(726, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'Alanisah Macagaan has submitted a Request for Quotation (RFQ-2026-03-008)', 8, 0, '2026-03-12 07:51:35', '2026-03-12 07:51:35'),
(727, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'Alanisah Macagaan has submitted a Request for Quotation (RFQ-2026-03-008)', 8, 0, '2026-03-12 07:51:35', '2026-03-12 07:51:35'),
(728, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'Alanisah Macagaan has submitted a Request for Quotation (RFQ-2026-03-008)', 8, 0, '2026-03-12 07:51:35', '2026-03-12 07:51:35'),
(729, 'head', 5, 'rfq_submitted', 'RFQ Submitted', 'Your Request for Quotation (RFQ-2026-03-008) has been submitted and is pending review.', 8, 0, '2026-03-12 07:51:35', '2026-03-12 07:51:35'),
(730, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 16, 0, '2026-03-12 07:53:31', '2026-03-12 07:53:31'),
(731, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 16, 0, '2026-03-12 07:53:31', '2026-03-12 07:53:31'),
(732, 'head', 3, 'budget_request_submitted', 'Budget Request Submitted', 'Your PCV request has been submitted and is pending approval.', 16, 1, '2026-03-12 07:53:31', '2026-03-24 17:19:47'),
(733, 'employee', 5, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0008', 16, 0, '2026-03-12 07:54:11', '2026-03-12 07:54:11'),
(734, 'head', 3, 'budget_request_approved', 'PCV Approved', 'Your PCV (Petty Cash Voucher) has been approved! You may now fill out Section II. PCV No: PCV-0010-2026-03-0008', 16, 1, '2026-03-12 07:54:11', '2026-03-12 07:54:56'),
(735, 'head', 5, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-03-0008', 16, 0, '2026-03-12 07:55:14', '2026-03-12 07:55:14'),
(736, 'head', 8, 'budget_liquidation_submitted', 'PCV Liquidation Submitted', 'Employee has submitted liquidation for PCV: PCV-0010-2026-03-0008', 16, 0, '2026-03-12 07:55:14', '2026-03-12 07:55:14'),
(737, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 25, 1, '2026-03-12 12:03:04', '2026-03-24 17:19:47'),
(738, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 25, 0, '2026-03-12 12:03:04', '2026-03-12 12:03:04'),
(739, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 25, 0, '2026-03-12 12:03:04', '2026-03-12 12:03:04'),
(740, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 25, 0, '2026-03-12 12:03:04', '2026-03-12 12:03:04'),
(741, 'employee', 3, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 25, 1, '2026-03-12 12:03:04', '2026-03-17 06:08:19'),
(742, 'employee', 3, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-018) has been approved.', 25, 1, '2026-03-12 12:04:04', '2026-03-17 06:08:19'),
(743, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 26, 1, '2026-03-12 12:13:06', '2026-03-24 16:16:55'),
(744, 'employee', 3, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 26, 1, '2026-03-12 12:13:06', '2026-03-17 06:08:19'),
(745, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0016) has been approved.', 26, 1, '2026-03-12 12:16:23', '2026-03-17 06:08:19'),
(746, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 27, 1, '2026-03-12 12:17:48', '2026-03-24 16:16:55'),
(747, 'employee', 3, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 27, 1, '2026-03-12 12:17:48', '2026-03-17 06:08:19'),
(748, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0017) has been approved.', 27, 1, '2026-03-12 12:18:10', '2026-03-17 06:08:19'),
(749, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 28, 1, '2026-03-12 12:27:17', '2026-03-24 16:16:55'),
(750, 'employee', 3, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 28, 1, '2026-03-12 12:27:17', '2026-03-17 06:08:19'),
(751, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0018) has been approved.', 28, 1, '2026-03-12 12:28:04', '2026-03-17 06:08:19'),
(752, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 26, 1, '2026-03-12 14:44:37', '2026-03-24 17:19:47'),
(753, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 26, 0, '2026-03-12 14:44:37', '2026-03-12 14:44:37'),
(754, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 26, 0, '2026-03-12 14:44:37', '2026-03-12 14:44:37'),
(755, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 26, 0, '2026-03-12 14:44:37', '2026-03-12 14:44:37'),
(756, 'head', 1, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 26, 1, '2026-03-12 14:44:37', '2026-03-24 16:16:55'),
(757, 'employee', 7, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-019) has been approved.', 26, 0, '2026-03-12 14:46:36', '2026-03-12 14:46:36'),
(758, 'head', 1, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-019) has been approved.', 26, 1, '2026-03-12 14:46:36', '2026-03-24 16:16:55'),
(759, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 27, 1, '2026-03-17 05:57:11', '2026-03-24 17:19:47'),
(760, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 27, 0, '2026-03-17 05:57:11', '2026-03-17 05:57:11'),
(761, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 27, 0, '2026-03-17 05:57:11', '2026-03-17 05:57:11'),
(762, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 27, 0, '2026-03-17 05:57:11', '2026-03-17 05:57:11'),
(763, 'employee', 3, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 27, 1, '2026-03-17 05:57:11', '2026-03-17 06:08:19'),
(764, 'employee', 3, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-020) has been approved.', 27, 1, '2026-03-17 05:57:28', '2026-03-17 05:57:51'),
(765, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-009)', 9, 1, '2026-03-17 06:08:09', '2026-03-24 17:19:47'),
(766, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-009)', 9, 0, '2026-03-17 06:08:09', '2026-03-17 06:08:09'),
(767, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-009)', 9, 0, '2026-03-17 06:08:09', '2026-03-17 06:08:09'),
(768, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-009)', 9, 0, '2026-03-17 06:08:09', '2026-03-17 06:08:09'),
(769, 'employee', 3, 'rfq_submitted', 'RFQ Submitted', 'Your Request for Quotation (RFQ-2026-03-009) has been submitted and is pending review.', 9, 1, '2026-03-17 06:08:09', '2026-03-17 06:08:19'),
(770, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 29, 1, '2026-03-17 06:11:54', '2026-03-24 16:16:55'),
(771, 'employee', 3, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 29, 1, '2026-03-17 06:11:54', '2026-03-24 16:11:11'),
(772, 'head', 5, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 17, 0, '2026-03-17 06:12:10', '2026-03-17 06:12:10'),
(773, 'head', 8, 'budget_request', 'New PCV Request', 'New PCV (Petty Cash Voucher) request submitted for approval', 17, 0, '2026-03-17 06:12:10', '2026-03-17 06:12:10'),
(774, 'employee', 3, 'budget_request_submitted', 'Budget Request Submitted', 'Your PCV request has been submitted and is pending approval.', 17, 1, '2026-03-17 06:12:10', '2026-03-24 16:11:11'),
(775, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 28, 1, '2026-03-17 06:12:26', '2026-03-24 17:19:47'),
(776, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 28, 0, '2026-03-17 06:12:26', '2026-03-17 06:12:26'),
(777, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 28, 0, '2026-03-17 06:12:26', '2026-03-17 06:12:26'),
(778, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 28, 0, '2026-03-17 06:12:26', '2026-03-17 06:12:26'),
(779, 'employee', 3, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 28, 1, '2026-03-17 06:12:26', '2026-03-24 16:11:11'),
(780, 'employee', 3, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-021) has been approved.', 28, 1, '2026-03-17 06:12:44', '2026-03-24 16:11:11'),
(781, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-010)', 10, 1, '2026-03-17 06:13:27', '2026-03-24 17:19:47');
INSERT INTO `notifications` (`id`, `recipient_role`, `recipient_id`, `type`, `title`, `message`, `related_request_id`, `is_read`, `created_at`, `updated_at`) VALUES
(782, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-010)', 10, 0, '2026-03-17 06:13:27', '2026-03-17 06:13:27'),
(783, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-010)', 10, 0, '2026-03-17 06:13:27', '2026-03-17 06:13:27'),
(784, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-010)', 10, 0, '2026-03-17 06:13:27', '2026-03-17 06:13:27'),
(785, 'employee', 3, 'rfq_submitted', 'RFQ Submitted', 'Your Request for Quotation (RFQ-2026-03-010) has been submitted and is pending review.', 10, 1, '2026-03-17 06:13:27', '2026-03-24 16:11:11'),
(786, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 29, 1, '2026-03-17 06:18:22', '2026-03-24 17:19:47'),
(787, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 29, 0, '2026-03-17 06:18:22', '2026-03-17 06:18:22'),
(788, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 29, 0, '2026-03-17 06:18:22', '2026-03-17 06:18:22'),
(789, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 29, 0, '2026-03-17 06:18:22', '2026-03-17 06:18:22'),
(790, 'employee', 3, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 29, 1, '2026-03-17 06:18:22', '2026-03-24 16:11:11'),
(791, 'employee', 3, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-022) has been approved.', 29, 1, '2026-03-17 06:18:30', '2026-03-17 06:18:35'),
(792, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-011)', 11, 1, '2026-03-17 06:18:51', '2026-03-24 17:19:47'),
(793, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-011)', 11, 0, '2026-03-17 06:18:51', '2026-03-17 06:18:51'),
(794, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-011)', 11, 0, '2026-03-17 06:18:51', '2026-03-17 06:18:51'),
(795, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-011)', 11, 0, '2026-03-17 06:18:51', '2026-03-17 06:18:51'),
(796, 'employee', 3, 'rfq_submitted', 'RFQ Submitted', 'Your Request for Quotation (RFQ-2026-03-011) has been submitted and is pending review.', 11, 1, '2026-03-17 06:18:51', '2026-03-24 16:11:11'),
(797, 'employee', 3, 'rfq_approved', 'RFQ Approved', 'Your Request for Quotation (RFQ-2026-03-011) has been approved by Pardise Mimbantas', 11, 1, '2026-03-17 06:19:17', '2026-03-17 06:27:00'),
(798, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 30, 1, '2026-03-24 16:15:48', '2026-03-24 16:16:55'),
(799, 'employee', 3, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 30, 1, '2026-03-24 16:15:48', '2026-03-24 17:16:21'),
(800, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0019) has been approved.', 30, 1, '2026-03-24 16:16:30', '2026-03-24 17:16:21'),
(801, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 31, 1, '2026-03-24 17:08:45', '2026-03-25 04:49:00'),
(802, 'employee', 3, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 31, 1, '2026-03-24 17:08:50', '2026-03-24 17:16:21'),
(803, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 32, 1, '2026-03-24 17:08:51', '2026-03-25 04:49:00'),
(804, 'employee', 3, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 32, 1, '2026-03-24 17:08:55', '2026-03-24 17:16:21'),
(805, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 33, 1, '2026-03-24 17:11:04', '2026-03-25 04:49:00'),
(806, 'employee', 3, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 33, 1, '2026-03-24 17:11:08', '2026-03-24 17:16:21'),
(807, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 30, 1, '2026-03-24 17:16:05', '2026-03-24 17:19:47'),
(808, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 30, 0, '2026-03-24 17:16:05', '2026-03-24 17:16:05'),
(809, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 30, 0, '2026-03-24 17:16:05', '2026-03-24 17:16:05'),
(810, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 30, 0, '2026-03-24 17:16:05', '2026-03-24 17:16:05'),
(811, 'employee', 3, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 30, 1, '2026-03-24 17:16:05', '2026-03-24 17:16:21'),
(812, 'employee', 3, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-023) has been approved.', 30, 1, '2026-03-24 17:17:55', '2026-03-25 04:48:58'),
(813, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 31, 1, '2026-03-24 17:19:38', '2026-03-24 17:19:47'),
(814, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 31, 0, '2026-03-24 17:19:38', '2026-03-24 17:19:38'),
(815, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 31, 0, '2026-03-24 17:19:38', '2026-03-24 17:19:38'),
(816, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 31, 0, '2026-03-24 17:19:38', '2026-03-24 17:19:38'),
(817, 'employee', 3, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 31, 1, '2026-03-24 17:19:38', '2026-03-25 04:48:58'),
(818, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 32, 0, '2026-03-24 17:30:09', '2026-03-24 17:30:09'),
(819, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 32, 0, '2026-03-24 17:30:09', '2026-03-24 17:30:09'),
(820, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 32, 0, '2026-03-24 17:30:09', '2026-03-24 17:30:09'),
(821, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 32, 0, '2026-03-24 17:30:09', '2026-03-24 17:30:09'),
(822, 'employee', 3, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 32, 1, '2026-03-24 17:30:09', '2026-03-25 04:48:58'),
(823, 'employee', 3, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-024) has been approved.', 32, 1, '2026-03-24 17:33:12', '2026-03-25 04:48:58'),
(824, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 34, 1, '2026-03-24 17:34:49', '2026-03-25 04:49:00'),
(825, 'employee', 3, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 34, 1, '2026-03-24 17:34:49', '2026-03-25 04:48:58'),
(826, 'employee', 3, 'request_approved', 'Human Resources Request Approved', 'Your human resources request (DMW-HRMO-PERSONNEL-A-RQST-26-03-0020) has been approved.', 34, 1, '2026-03-24 17:36:22', '2026-03-25 04:48:58'),
(827, 'head', 1, 'request_submitted', 'New Request Submitted', 'employee employee submitted a new HR Request request to Human Resources', 35, 1, '2026-03-24 17:40:25', '2026-03-25 04:49:00'),
(828, 'employee', 3, 'request_submitted', 'HR Request Submitted', 'Your hr request has been submitted and is pending approval.', 35, 1, '2026-03-24 17:40:25', '2026-03-25 04:48:58'),
(829, 'employee', 3, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined. Reason: Test Email Decline...', 35, 1, '2026-03-24 17:41:03', '2026-03-25 04:48:58'),
(830, 'employee', 3, 'request_rejected', 'Human Resources Request Declined', 'Your human resources request has been declined. Reason: Test Email 2', 33, 1, '2026-03-25 04:49:26', '2026-03-25 16:04:56'),
(831, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 33, 0, '2026-03-25 04:51:56', '2026-03-25 04:51:56'),
(832, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 33, 0, '2026-03-25 04:51:56', '2026-03-25 04:51:56'),
(833, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 33, 0, '2026-03-25 04:51:56', '2026-03-25 04:51:56'),
(834, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 33, 0, '2026-03-25 04:51:56', '2026-03-25 04:51:56'),
(835, 'employee', 3, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 33, 1, '2026-03-25 04:51:56', '2026-03-25 16:04:56'),
(836, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 34, 0, '2026-03-25 05:03:38', '2026-03-25 05:03:38'),
(837, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 34, 0, '2026-03-25 05:03:38', '2026-03-25 05:03:38'),
(838, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 34, 0, '2026-03-25 05:03:38', '2026-03-25 05:03:38'),
(839, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 34, 0, '2026-03-25 05:03:38', '2026-03-25 05:03:38'),
(840, 'employee', 3, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 34, 1, '2026-03-25 05:03:38', '2026-03-25 16:04:56'),
(841, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 35, 0, '2026-03-25 05:04:54', '2026-03-25 05:04:54'),
(842, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 35, 0, '2026-03-25 05:04:54', '2026-03-25 05:04:54'),
(843, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 35, 0, '2026-03-25 05:04:54', '2026-03-25 05:04:54'),
(844, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 35, 0, '2026-03-25 05:04:54', '2026-03-25 05:04:54'),
(845, 'employee', 3, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 35, 1, '2026-03-25 05:04:54', '2026-03-25 16:04:56'),
(846, 'employee', 3, 'procurement_request_rejected', 'Procurement Request Rejected', 'Your procurement request has been rejected. Reason: Test Email 3', 35, 1, '2026-03-25 05:05:33', '2026-03-25 16:04:56'),
(847, 'employee', 3, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-025) has been approved.', 34, 1, '2026-03-25 05:05:50', '2026-03-25 05:08:25'),
(848, 'head', 3, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 36, 0, '2026-03-25 05:38:10', '2026-03-25 05:38:10'),
(849, 'head', 9, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 36, 0, '2026-03-25 05:38:10', '2026-03-25 05:38:10'),
(850, 'head', 6, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 36, 0, '2026-03-25 05:38:10', '2026-03-25 05:38:10'),
(851, 'head', 7, 'procurement_request_submitted', 'New Procurement Request', 'A new purchase request has been submitted for review.', 36, 0, '2026-03-25 05:38:10', '2026-03-25 05:38:10'),
(852, 'employee', 3, 'procurement_request_submitted', 'Procurement Request Submitted', 'Your purchase request has been submitted and is pending review.', 36, 1, '2026-03-25 05:38:10', '2026-03-25 16:04:56'),
(853, 'employee', 3, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-026) has been approved.', 36, 1, '2026-03-25 05:38:21', '2026-03-25 16:04:56'),
(854, 'employee', 3, 'procurement_request_approved', 'Procurement Request Approved', 'Your purchase request (PR R10-2026-03-027) has been approved.', 33, 1, '2026-03-25 06:14:43', '2026-03-25 16:04:56'),
(855, 'head', 3, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-012)', 12, 0, '2026-03-25 06:26:41', '2026-03-25 06:26:41'),
(856, 'head', 6, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-012)', 12, 0, '2026-03-25 06:26:42', '2026-03-25 06:26:42'),
(857, 'head', 7, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-012)', 12, 0, '2026-03-25 06:26:42', '2026-03-25 06:26:42'),
(858, 'head', 9, 'rfq_submitted', 'New RFQ Submitted', 'employee employee has submitted a Request for Quotation (RFQ-2026-03-012)', 12, 0, '2026-03-25 06:26:42', '2026-03-25 06:26:42'),
(859, 'employee', 3, 'rfq_submitted', 'RFQ Submitted', 'Your Request for Quotation (RFQ-2026-03-012) has been submitted and is pending review.', 12, 1, '2026-03-25 06:26:42', '2026-03-25 16:04:56'),
(860, 'head', 4, 'coaf_request', 'New COAF Request', 'A new COAF request has been submitted and is pending review.', 13, 0, '2026-03-25 15:11:23', '2026-03-25 15:11:23'),
(861, 'employee', 3, 'coaf_request_submitted', 'COAF Request Submitted', 'Your COAF request has been submitted and is pending approval.', 13, 1, '2026-03-25 15:11:23', '2026-03-25 16:04:56'),
(862, 'employee', 3, 'accounting_approved', 'Accounting Document Approved', 'Your accounting document has been approved', 13, 1, '2026-03-25 15:17:40', '2026-03-25 16:04:56'),
(863, 'head', 4, 'conpca_request', 'New CONPCA Request', 'A new CONPCA request has been submitted and is pending review.', 16, 0, '2026-03-25 15:18:19', '2026-03-25 15:18:19'),
(864, 'employee', 3, 'conpca_request_submitted', 'CONPCA Request Submitted', 'Your CONPCA request has been submitted and is pending approval.', 16, 1, '2026-03-25 15:18:20', '2026-03-25 16:04:57'),
(865, 'head', 4, 'coaf_request', 'New COAF Request', 'A new COAF request has been submitted and is pending review.', 14, 0, '2026-03-25 16:05:50', '2026-03-25 16:05:50'),
(866, 'employee', 3, 'coaf_request_submitted', 'COAF Request Submitted', 'Your COAF request has been submitted and is pending approval.', 14, 0, '2026-03-25 16:05:50', '2026-03-25 16:05:50'),
(867, 'employee', 3, 'accounting_approved', 'Accounting Document Approved', 'Your accounting document has been approved', 14, 0, '2026-03-25 16:20:49', '2026-03-25 16:20:49'),
(868, 'head', 4, 'coaf_request', 'New COAF Request', 'A new COAF request has been submitted and is pending review.', 15, 0, '2026-03-25 16:29:03', '2026-03-25 16:29:03'),
(869, 'employee', 3, 'coaf_request_submitted', 'COAF Request Submitted', 'Your COAF request has been submitted and is pending approval.', 15, 0, '2026-03-25 16:29:03', '2026-03-25 16:29:03'),
(870, 'employee', 3, 'accounting_approved', 'Accounting Document Approved', 'Your accounting document has been approved.', 15, 0, '2026-03-25 16:29:22', '2026-03-25 16:29:22'),
(871, 'head', 4, 'coaf_request', 'New COAF Request', 'A new COAF request has been submitted and is pending review.', 16, 0, '2026-03-25 16:30:51', '2026-03-25 16:30:51'),
(872, 'employee', 1, 'coaf_request_submitted', 'COAF Request Submitted', 'Your COAF request has been submitted and is pending approval.', 16, 0, '2026-03-25 16:30:51', '2026-03-25 16:30:51'),
(873, 'employee', 1, 'accounting_approved', 'Accounting Document Approved', 'Your accounting document has been approved.', 16, 0, '2026-03-25 16:31:04', '2026-03-25 16:31:04'),
(874, 'head', 4, 'conpca_request', 'New CONPCA Request', 'A new CONPCA request has been submitted and is pending review.', 17, 0, '2026-03-25 16:31:35', '2026-03-25 16:31:35'),
(875, 'employee', 1, 'conpca_request_submitted', 'CONPCA Request Submitted', 'Your CONPCA request has been submitted and is pending approval.', 17, 0, '2026-03-25 16:31:35', '2026-03-25 16:31:35'),
(876, 'employee', 1, 'accounting_approved', 'Accounting Document Approved', 'Your accounting document has been approved.', 17, 0, '2026-03-25 16:31:43', '2026-03-25 16:31:43'),
(877, 'head', 4, 'coaf_request', 'New COAF Request', 'A new COAF request has been submitted and is pending review.', 17, 0, '2026-03-25 16:32:27', '2026-03-25 16:32:27'),
(878, 'employee', 1, 'coaf_request_submitted', 'COAF Request Submitted', 'Your COAF request has been submitted and is pending approval.', 17, 0, '2026-03-25 16:32:27', '2026-03-25 16:32:27'),
(879, 'employee', 1, 'accounting_approved', 'Accounting Document Approved', 'Your accounting document has been approved.', 17, 0, '2026-03-25 16:32:37', '2026-03-25 16:32:37'),
(880, 'head', 4, 'coaf_request', 'New COAF Request', 'A new COAF request has been submitted and is pending review.', 18, 0, '2026-03-25 16:33:35', '2026-03-25 16:33:35'),
(881, 'employee', 1, 'coaf_request_submitted', 'COAF Request Submitted', 'Your COAF request has been submitted and is pending approval.', 18, 0, '2026-03-25 16:33:35', '2026-03-25 16:33:35'),
(882, 'employee', 1, 'accounting_rejected', 'Accounting Document Rejected', 'Your accounting document has been rejected. Reason: Test Email 4', 18, 0, '2026-03-25 16:33:49', '2026-03-25 16:33:49'),
(883, 'head', 4, 'coaf_request', 'New COAF Request', 'A new COAF request has been submitted and is pending review.', 19, 0, '2026-03-25 16:34:17', '2026-03-25 16:34:17'),
(884, 'employee', 1, 'coaf_request_submitted', 'COAF Request Submitted', 'Your COAF request has been submitted and is pending approval.', 19, 0, '2026-03-25 16:34:17', '2026-03-25 16:34:17'),
(885, 'employee', 3, 'accounting_rejected', 'Accounting Document Rejected', 'Your accounting document has been rejected. Reason: Test Email 5', 16, 0, '2026-03-25 16:35:30', '2026-03-25 16:35:30'),
(886, 'head', 4, 'coaf_request', 'New COAF Request', 'A new COAF request has been submitted and is pending review.', 20, 0, '2026-03-25 16:38:34', '2026-03-25 16:38:34'),
(887, 'employee', 1, 'coaf_request_submitted', 'COAF Request Submitted', 'Your COAF request has been submitted and is pending approval.', 20, 0, '2026-03-25 16:38:34', '2026-03-25 16:38:34'),
(888, 'employee', 1, 'accounting_approved', 'Accounting Document Approved', 'Your accounting document has been approved.', 20, 0, '2026-03-25 16:38:57', '2026-03-25 16:38:57'),
(889, 'head', 4, 'coaf_request', 'New COAF Request', 'A new COAF request has been submitted and is pending review.', 21, 0, '2026-03-25 16:40:25', '2026-03-25 16:40:25'),
(890, 'employee', 1, 'coaf_request_submitted', 'COAF Request Submitted', 'Your COAF request has been submitted and is pending approval.', 21, 0, '2026-03-25 16:40:25', '2026-03-25 16:40:25'),
(891, 'employee', 1, 'accounting_approved', 'Accounting Document Approved', 'Your accounting document has been approved.', 21, 0, '2026-03-25 16:43:11', '2026-03-25 16:43:11'),
(892, 'head', 4, 'coaf_request', 'New COAF Request', 'A new COAF request has been submitted and is pending review.', 22, 0, '2026-03-25 16:50:35', '2026-03-25 16:50:35'),
(893, 'employee', 1, 'coaf_request_submitted', 'COAF Request Submitted', 'Your COAF request has been submitted and is pending approval.', 22, 0, '2026-03-25 16:50:35', '2026-03-25 16:50:35'),
(894, 'employee', 1, 'accounting_rejected', 'COAF Document Rejected', 'Your COAF document request has been rejected. Reason: Test Email 8', 22, 0, '2026-03-25 16:54:53', '2026-03-25 16:54:53'),
(895, 'head', 4, 'conpca_request', 'New CONPCA Request', 'A new CONPCA request has been submitted and is pending review.', 18, 0, '2026-03-25 17:01:10', '2026-03-25 17:01:10'),
(896, 'employee', 1, 'conpca_request_submitted', 'CONPCA Request Submitted', 'Your CONPCA request has been submitted and is pending approval.', 18, 0, '2026-03-25 17:01:10', '2026-03-25 17:01:10'),
(897, 'employee', 1, 'accounting_rejected', 'CONPCA Document Rejected', 'Your CONPCA document request has been rejected. Reason: Test Email 9', 18, 0, '2026-03-25 17:03:14', '2026-03-25 17:03:14');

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
(4, 'Records Management Office', 'RMO', 'Maintains and manages organizational records and archives', 1, '2026-02-12 01:23:25', '2026-02-12 01:23:25'),
(5, 'Budget Office', 'BO', 'Handles budget planning, allocation, and monitoring', 1, '2026-02-12 01:23:25', '2026-02-12 01:23:25'),
(6, 'Accounting Office', 'AO', 'Manages accounting and financial reporting', 1, '2026-02-12 01:23:25', '2026-02-12 01:23:25'),
(7, 'Procurement Office', 'PO', 'Handles procurement and supply chain management', 1, '2026-02-12 01:23:25', '2026-02-12 01:23:25'),
(8, 'Processing Division', 'PRO', 'Handles OEC processing', 1, '2026-02-12 01:26:27', '2026-02-12 01:26:27'),
(16, 'Welfare Reintegration and Service Division', 'WRSD', 'Processing of Livlihood and Balik Manggagawa Program', 1, '2026-02-12 07:00:46', '2026-02-12 07:00:46'),
(17, 'Human Resource', NULL, NULL, 1, '2026-04-14 02:44:28', '2026-04-14 02:44:28');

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
(1, 4, 3, 'head', 'Purchase Request', 'PR', 'for printing', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-03\",\"purpose\":\"for printing\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"ream\",\"description\":\"bondpaper\",\"quantity\":\"20\",\"unitCost\":\"200\",\"totalCost\":\"4000.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Juliana Kate Villarmino dela Rama\",\"designation\":\"Assistant Aide\"},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-001', 'DMW-X', 'FAD', '2026-03-03', 'for printing', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"ream\",\"description\":\"bondpaper\",\"quantity\":\"20\",\"unitCost\":\"200\",\"totalCost\":\"4000.00\"}]', '{\"signature\":null,\"printedName\":\"Juliana Kate Villarmino dela Rama\",\"designation\":\"Assistant Aide\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-03 03:02:10', '2026-03-03 03:10:04', '2026-03-03 03:10:04', '2026-03-03 03:02:10', '2026-03-03 03:10:04'),
(2, 4, 3, 'head', 'Purchase Request', 'PR', 'for meetings', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-03\",\"purpose\":\"for meetings\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pcs\",\"description\":\"chair\",\"quantity\":\"20\",\"unitCost\":\"800\",\"totalCost\":\"16000.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Juliana Kate Villarmino dela Rama\",\"designation\":\"Assistant Aide\"},\"approved_by\":{\"signature\":null,\"printedName\":null,\"designation\":null}}', NULL, 'DMW-X', 'FAD', '2026-03-03', 'for meetings', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pcs\",\"description\":\"chair\",\"quantity\":\"20\",\"unitCost\":\"800\",\"totalCost\":\"16000.00\"}]', '{\"signature\":null,\"printedName\":\"Juliana Kate Villarmino dela Rama\",\"designation\":\"Assistant Aide\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'rejected', 'no too many', '2026-03-03 03:11:05', '2026-03-03 03:11:33', NULL, '2026-03-03 03:11:05', '2026-03-03 03:11:33'),
(3, 4, 3, 'head', 'Purchase Request', 'PR', 'for meetings', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-03\",\"purpose\":\"for meetings\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pcs\",\"description\":\"chairs\",\"quantity\":\"10\",\"unitCost\":\"600\",\"totalCost\":\"6000.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Juliana Kate Villarmino dela Rama\",\"designation\":\"Assistant Aide\"},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-002', 'DMW-X', 'FAD', '2026-03-03', 'for meetings', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pcs\",\"description\":\"chairs\",\"quantity\":\"10\",\"unitCost\":\"600\",\"totalCost\":\"6000.00\"}]', '{\"signature\":null,\"printedName\":\"Juliana Kate Villarmino dela Rama\",\"designation\":\"Assistant Aide\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-03 03:21:39', '2026-03-03 04:55:06', '2026-03-03 04:55:06', '2026-03-03 03:21:39', '2026-03-03 04:55:06'),
(4, 4, 3, 'head', 'Purchase Request', 'PR', 'for donation', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-03\",\"purpose\":\"for donation\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"kg\",\"description\":\"rice 5kg\",\"quantity\":\"20\",\"unitCost\":\"200\",\"totalCost\":\"4000.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Juliana Kate Villarmino dela Rama\",\"designation\":\"Assistant Aide\"},\"approved_by\":{\"signature\":null,\"printedName\":null,\"designation\":null}}', NULL, 'DMW-X', 'FAD', '2026-03-03', 'for donation', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"kg\",\"description\":\"rice 5kg\",\"quantity\":\"20\",\"unitCost\":\"200\",\"totalCost\":\"4000.00\"}]', '{\"signature\":null,\"printedName\":\"Juliana Kate Villarmino dela Rama\",\"designation\":\"Assistant Aide\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'pending', NULL, '2026-03-03 06:13:34', NULL, NULL, '2026-03-03 06:13:34', '2026-03-03 06:13:34'),
(5, 4, 3, 'head', 'Purchase Request', 'PR', 'Wla lang request request lang ko', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-05\",\"purpose\":\"Wla lang request request lang ko\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pieces\",\"description\":\"pencil\",\"quantity\":\"5\",\"unitCost\":\"20\",\"totalCost\":\"100.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Juliana Kate Villarmino dela Rama\",\"designation\":\"Accountant III\"},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-003', 'DMW-X', 'FAD', '2026-03-05', 'Wla lang request request lang ko', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pieces\",\"description\":\"pencil\",\"quantity\":\"5\",\"unitCost\":\"20\",\"totalCost\":\"100.00\"}]', '{\"signature\":null,\"printedName\":\"Juliana Kate Villarmino dela Rama\",\"designation\":\"Accountant III\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-05 06:14:40', '2026-03-05 06:14:57', '2026-03-05 06:14:57', '2026-03-05 06:14:40', '2026-03-05 06:14:57'),
(6, 4, 3, 'head', 'Purchase Request', 'PR', 'Lorem Ipsom', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-05\",\"purpose\":\"Lorem Ipsom\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"boxes\",\"description\":\"Clear plastic folder\",\"quantity\":\"1\",\"unitCost\":\"300\",\"totalCost\":\"300.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Juliana Kate Villarmino dela Rama\",\"designation\":\"Accountant III\"},\"approved_by\":{\"signature\":null,\"printedName\":null,\"designation\":null}}', NULL, 'DMW-X', 'FAD', '2026-03-05', 'Lorem Ipsom', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"boxes\",\"description\":\"Clear plastic folder\",\"quantity\":\"1\",\"unitCost\":\"300\",\"totalCost\":\"300.00\"}]', '{\"signature\":null,\"printedName\":\"Juliana Kate Villarmino dela Rama\",\"designation\":\"Accountant III\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'rejected', 'NO naay daghan stock', '2026-03-05 07:32:42', '2026-03-05 07:33:06', NULL, '2026-03-05 07:32:42', '2026-03-05 07:33:06'),
(7, 4, 3, 'head', 'Purchase Request', 'PR', 'Testing as a Head 5', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-05\",\"purpose\":\"Testing as a Head 5\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"ream\",\"description\":\"a4 size 80 gsm bond paper\",\"quantity\":\"5\",\"unitCost\":\"230\",\"totalCost\":\"1150.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Janice Beating\",\"designation\":\"BAC Chairperson\"},\"approved_by\":{\"signature\":null,\"printedName\":null,\"designation\":null}}', NULL, 'DMW-X', 'FAD', '2026-03-05', 'Testing as a Head 5', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"ream\",\"description\":\"a4 size 80 gsm bond paper\",\"quantity\":\"5\",\"unitCost\":\"230\",\"totalCost\":\"1150.00\"}]', '{\"signature\":null,\"printedName\":\"Janice Beating\",\"designation\":\"BAC Chairperson\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'pending', NULL, '2026-03-05 14:37:45', NULL, NULL, '2026-03-05 14:37:45', '2026-03-05 14:37:45'),
(8, 1, 3, 'head', 'Purchase Request', 'PR', 'Testing as HR Head 1', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-06\",\"purpose\":\"Testing as HR Head 1\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"box\",\"description\":\"A4 80 gsm bond paper\",\"quantity\":\"1\",\"unitCost\":\"500\",\"totalCost\":\"500.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"},\"approved_by\":{\"signature\":null,\"printedName\":null,\"designation\":null}}', NULL, 'DMW-X', 'FAD', '2026-03-06', 'Testing as HR Head 1', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"box\",\"description\":\"A4 80 gsm bond paper\",\"quantity\":\"1\",\"unitCost\":\"500\",\"totalCost\":\"500.00\"}]', '{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'rejected', 'Testing Rejections', '2026-03-06 04:15:14', '2026-03-06 07:12:45', NULL, '2026-03-06 04:15:14', '2026-03-06 07:12:45'),
(9, 1, 3, 'head', 'Purchase Request', 'PR', 'Testing as HR Head 2', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-06\",\"purpose\":\"Testing as HR Head 2\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"set\",\"description\":\"Testing as HR Head 2\",\"quantity\":\"11\",\"unitCost\":\"203\",\"totalCost\":\"2233.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-004', 'DMW-X', 'FAD', '2026-03-06', 'Testing as HR Head 2', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"set\",\"description\":\"Testing as HR Head 2\",\"quantity\":\"11\",\"unitCost\":\"203\",\"totalCost\":\"2233.00\"}]', '{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-06 04:37:03', '2026-03-06 05:08:47', '2026-03-06 05:08:47', '2026-03-06 04:37:03', '2026-03-06 05:08:47'),
(10, 1, 3, 'head', 'Purchase Request', 'PR', 'Testing as HR Head 3', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-06\",\"purpose\":\"Testing as HR Head 3\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pieces\",\"description\":\"Testing as HR Head 3\",\"quantity\":\"121\",\"unitCost\":\"1222\",\"totalCost\":\"147862.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-005', 'DMW-X', 'FAD', '2026-03-06', 'Testing as HR Head 3', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pieces\",\"description\":\"Testing as HR Head 3\",\"quantity\":\"121\",\"unitCost\":\"1222\",\"totalCost\":\"147862.00\"}]', '{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-06 05:11:11', '2026-03-06 05:11:22', '2026-03-06 05:11:22', '2026-03-06 05:11:11', '2026-03-06 05:11:22'),
(11, 1, 3, 'head', 'Purchase Request', 'PR', 'Testing as HR Head 4', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-06\",\"purpose\":\"Testing as HR Head 4\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"meter\",\"description\":\"Testing as HR Head 4\",\"quantity\":\"123\",\"unitCost\":\"12332\",\"totalCost\":\"1516836.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-006', 'DMW-X', 'FAD', '2026-03-06', 'Testing as HR Head 4', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"meter\",\"description\":\"Testing as HR Head 4\",\"quantity\":\"123\",\"unitCost\":\"12332\",\"totalCost\":\"1516836.00\"}]', '{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-06 05:12:34', '2026-03-06 05:12:45', '2026-03-06 05:12:45', '2026-03-06 05:12:34', '2026-03-06 05:12:45'),
(12, 4, 3, 'head', 'Purchase Request', 'PR', 'Testing as employee 1', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-06\",\"purpose\":\"Testing as employee 1\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"sets\",\"description\":\"Testing as employee 1\",\"quantity\":\"1233\",\"unitCost\":\"33\",\"totalCost\":\"40689.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Juliana Kate Villarmino dela Rama\",\"designation\":\"Accountant III\"},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-007', 'DMW-X', 'FAD', '2026-03-06', 'Testing as employee 1', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"sets\",\"description\":\"Testing as employee 1\",\"quantity\":\"1233\",\"unitCost\":\"33\",\"totalCost\":\"40689.00\"}]', '{\"signature\":null,\"printedName\":\"Juliana Kate Villarmino dela Rama\",\"designation\":\"Accountant III\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-06 05:25:06', '2026-03-06 05:25:20', '2026-03-06 05:25:20', '2026-03-06 05:25:06', '2026-03-06 05:25:20'),
(13, 7, 3, 'head', 'Purchase Request', 'PR', 'Testing as HR Head 4', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-06\",\"purpose\":\"Testing as HR Head 4\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pieces\",\"description\":\"Testing as HR Head 5\",\"quantity\":\"12\",\"unitCost\":\"134\",\"totalCost\":\"1608.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-008', 'DMW-X', 'FAD', '2026-03-06', 'Testing as HR Head 4', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pieces\",\"description\":\"Testing as HR Head 5\",\"quantity\":\"12\",\"unitCost\":\"134\",\"totalCost\":\"1608.00\"}]', '{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-06 05:38:01', '2026-03-06 05:38:11', '2026-03-06 05:38:11', '2026-03-06 05:38:01', '2026-03-06 05:38:11'),
(14, 7, 3, 'head', 'Purchase Request', 'PR', 'Testing as HR Head 4', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-06\",\"purpose\":\"Testing as HR Head 4\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"box\",\"description\":\"Testing as HR Head 5\",\"quantity\":\"1\",\"unitCost\":\"1000\",\"totalCost\":\"1000.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-009', 'DMW-X', 'FAD', '2026-03-06', 'Testing as HR Head 4', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"box\",\"description\":\"Testing as HR Head 5\",\"quantity\":\"1\",\"unitCost\":\"1000\",\"totalCost\":\"1000.00\"}]', '{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-06 05:56:51', '2026-03-06 05:57:00', '2026-03-06 05:57:00', '2026-03-06 05:56:51', '2026-03-06 05:57:00'),
(15, 8, 3, 'head', 'Purchase Request', 'PR', 'Testing as HR Head 123', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-06\",\"purpose\":\"Testing as HR Head 123\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"dozen\",\"description\":\"medium eggs\",\"quantity\":\"1\",\"unitCost\":\"127\",\"totalCost\":\"127.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Alanisah Macagaan\",\"designation\":null},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-010', 'DMW-X', 'FAD', '2026-03-06', 'Testing as HR Head 123', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"dozen\",\"description\":\"medium eggs\",\"quantity\":\"1\",\"unitCost\":\"127\",\"totalCost\":\"127.00\"}]', '{\"signature\":null,\"printedName\":\"Alanisah Macagaan\",\"designation\":null}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-06 08:13:50', '2026-03-06 08:14:08', '2026-03-06 08:14:08', '2026-03-06 08:13:50', '2026-03-06 08:14:08'),
(16, 8, 3, 'head', 'Purchase Request', 'PR', 'Testing as budget Head 1234', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-06\",\"purpose\":\"Testing as budget Head 1234\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pieces\",\"description\":\"Testing as budget Head 1234\",\"quantity\":\"1\",\"unitCost\":\"231\",\"totalCost\":\"231.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Alanisah Macagaan\",\"designation\":null},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-011', 'DMW-X', 'FAD', '2026-03-06', 'Testing as budget Head 1234', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pieces\",\"description\":\"Testing as budget Head 1234\",\"quantity\":\"1\",\"unitCost\":\"231\",\"totalCost\":\"231.00\"}]', '{\"signature\":null,\"printedName\":\"Alanisah Macagaan\",\"designation\":null}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-06 08:18:52', '2026-03-06 08:19:07', '2026-03-06 08:19:07', '2026-03-06 08:18:52', '2026-03-06 08:19:07'),
(17, 8, 3, 'head', 'Purchase Request', 'PR', 'Testing as budget Head 12345', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-06\",\"purpose\":\"Testing as budget Head 12345\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"box\",\"description\":\"Testing as budget Head 12345\",\"quantity\":\"12\",\"unitCost\":\"23\",\"totalCost\":\"276.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Alanisah Macagaan\",\"designation\":null},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-012', 'DMW-X', 'FAD', '2026-03-06', 'Testing as budget Head 12345', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"box\",\"description\":\"Testing as budget Head 12345\",\"quantity\":\"12\",\"unitCost\":\"23\",\"totalCost\":\"276.00\"}]', '{\"signature\":null,\"printedName\":\"Alanisah Macagaan\",\"designation\":null}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-06 08:32:39', '2026-03-06 08:32:53', '2026-03-06 08:32:53', '2026-03-06 08:32:39', '2026-03-06 08:32:53'),
(18, 8, 3, 'head', 'Purchase Request', 'PR', 'Testing as budget Head 123456', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-06\",\"purpose\":\"Testing as budget Head 123456\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pair\",\"description\":\"Testing as budget Head 123456\",\"quantity\":\"12\",\"unitCost\":\"31\",\"totalCost\":\"372.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Alanisah Macagaan\",\"designation\":\"Assistant Aide\"},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-013', 'DMW-X', 'FAD', '2026-03-06', 'Testing as budget Head 123456', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pair\",\"description\":\"Testing as budget Head 123456\",\"quantity\":\"12\",\"unitCost\":\"31\",\"totalCost\":\"372.00\"}]', '{\"signature\":null,\"printedName\":\"Alanisah Macagaan\",\"designation\":\"Assistant Aide\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-06 08:38:51', '2026-03-06 08:39:14', '2026-03-06 08:39:14', '2026-03-06 08:38:51', '2026-03-06 08:39:14'),
(19, 8, 3, 'head', 'Purchase Request', 'PR', 'Testing as budget Head 1234567', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-06\",\"purpose\":\"Testing as budget Head 1234567\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"boxes\",\"description\":\"Testing as budget Head 1234567\",\"quantity\":\"123\",\"unitCost\":\"321\",\"totalCost\":\"39483.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Alanisah Macagaan\",\"designation\":\"Assistant Aide\"},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-014', 'DMW-X', 'FAD', '2026-03-06', 'Testing as budget Head 1234567', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"boxes\",\"description\":\"Testing as budget Head 1234567\",\"quantity\":\"123\",\"unitCost\":\"321\",\"totalCost\":\"39483.00\"}]', '{\"signature\":null,\"printedName\":\"Alanisah Macagaan\",\"designation\":\"Assistant Aide\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-06 08:44:33', '2026-03-06 08:44:47', '2026-03-06 08:44:47', '2026-03-06 08:44:33', '2026-03-06 08:44:47'),
(20, 8, 3, 'head', 'Purchase Request', 'PR', 'Testing as budget Head 12345678', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-06\",\"purpose\":\"Testing as budget Head 12345678\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pc\",\"description\":\"Testing as budget Head 12345678\",\"quantity\":\"1\",\"unitCost\":\"100\",\"totalCost\":\"100.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Alanisah Macagaan\",\"designation\":\"Assistant Aide\"},\"approved_by\":{\"signature\":null,\"printedName\":null,\"designation\":null}}', NULL, 'DMW-X', 'FAD', '2026-03-06', 'Testing as budget Head 12345678', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pc\",\"description\":\"Testing as budget Head 12345678\",\"quantity\":\"1\",\"unitCost\":\"100\",\"totalCost\":\"100.00\"}]', '{\"signature\":null,\"printedName\":\"Alanisah Macagaan\",\"designation\":\"Assistant Aide\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'pending', NULL, '2026-03-06 08:51:01', NULL, NULL, '2026-03-06 08:51:01', '2026-03-06 08:51:01'),
(21, 7, 3, 'head', 'Purchase Request', 'PR', 'Naguba na ang akong mouse', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-12\",\"purpose\":\"Naguba na ang akong mouse\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pc\",\"description\":\"USB mouse\",\"quantity\":\"1\",\"unitCost\":\"1000\",\"totalCost\":\"1000.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-015', 'DMW-X', 'FAD', '2026-03-12', 'Naguba na ang akong mouse', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pc\",\"description\":\"USB mouse\",\"quantity\":\"1\",\"unitCost\":\"1000\",\"totalCost\":\"1000.00\"}]', '{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-12 06:08:07', '2026-03-12 06:08:30', '2026-03-12 06:08:30', '2026-03-12 06:08:07', '2026-03-12 06:08:30'),
(22, 7, 3, 'head', 'Purchase Request', 'PR', 'Testing 123', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-12\",\"purpose\":\"Testing 123\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"boxes\",\"description\":\"Testing 123\",\"quantity\":\"12\",\"unitCost\":\"1234\",\"totalCost\":\"14808.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"},\"approved_by\":{\"signature\":null,\"printedName\":null,\"designation\":null}}', NULL, 'DMW-X', 'FAD', '2026-03-12', 'Testing 123', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"boxes\",\"description\":\"Testing 123\",\"quantity\":\"12\",\"unitCost\":\"1234\",\"totalCost\":\"14808.00\"}]', '{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'rejected', 'Testing 123', '2026-03-12 06:54:11', '2026-03-12 06:57:57', NULL, '2026-03-12 06:54:11', '2026-03-12 06:57:57'),
(23, 7, 3, 'head', 'Purchase Request', 'PR', 'Testing 1234', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-12\",\"purpose\":\"Testing 1234\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"ream\",\"description\":\"Testing 1234\",\"quantity\":\"12\",\"unitCost\":\"232\",\"totalCost\":\"2784.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-016', 'DMW-X', 'FAD', '2026-03-12', 'Testing 1234', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"ream\",\"description\":\"Testing 1234\",\"quantity\":\"12\",\"unitCost\":\"232\",\"totalCost\":\"2784.00\"}]', '{\"signature\":null,\"printedName\":\"Jermelyn Dacula\",\"designation\":\"Assistant Secretary\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-12 07:12:17', '2026-03-12 07:42:30', '2026-03-12 07:42:30', '2026-03-12 07:12:17', '2026-03-12 07:42:30'),
(24, 8, 3, 'head', 'Purchase Request', 'PR', 'Testing 123', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-12\",\"purpose\":\"Testing 123\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"ream\",\"description\":\"Testing 123\",\"quantity\":\"12\",\"unitCost\":\"65\",\"totalCost\":\"780.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Alanisah Macagaan\",\"designation\":\"Assistant Aide\"},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-017', 'DMW-X', 'FAD', '2026-03-12', 'Testing 123', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"ream\",\"description\":\"Testing 123\",\"quantity\":\"12\",\"unitCost\":\"65\",\"totalCost\":\"780.00\"}]', '{\"signature\":null,\"printedName\":\"Alanisah Macagaan\",\"designation\":\"Assistant Aide\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-12 07:47:21', '2026-03-12 07:47:50', '2026-03-12 07:47:50', '2026-03-12 07:47:21', '2026-03-12 07:47:50'),
(26, 7, 3, 'head', 'Purchase Request', 'PR', 'Testing 1234', '{\"department\":\"DMW-X\",\"section\":\"FAD\",\"request_date\":\"2026-03-12\",\"purpose\":\"Testing 1234\",\"items\":[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pc\",\"description\":\"Testing 1234\",\"quantity\":\"123\",\"unitCost\":\"34\",\"totalCost\":\"4182.00\"}],\"requested_by\":{\"signature\":null,\"printedName\":\"Jermelyn Dave Dacula II\",\"designation\":\"Assistant Secretary\"},\"approved_by\":{\"printedName\":\"Pardise Mimbantas\",\"designation\":\"Procurement Head\",\"signature\":\"\"}}', 'R10-2026-03-019', 'DMW-X', 'FAD', '2026-03-12', 'Testing 1234', '[{\"stockNo\":\"PR-2026-0001\",\"unit\":\"pc\",\"description\":\"Testing 1234\",\"quantity\":\"123\",\"unitCost\":\"34\",\"totalCost\":\"4182.00\"}]', '{\"signature\":null,\"printedName\":\"Jermelyn Dave Dacula II\",\"designation\":\"Assistant Secretary\"}', '{\"signature\":null,\"printedName\":null,\"designation\":null}', 'approved', NULL, '2026-03-12 14:44:37', '2026-03-12 14:46:36', '2026-03-12 14:46:36', '2026-03-12 14:44:37', '2026-03-12 14:46:36');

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
  `decline_reason` text DEFAULT NULL,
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

INSERT INTO `requests` (`id`, `employee_id`, `assigned_to`, `assigned_role`, `title`, `form_type`, `request_code`, `control_number_status`, `department`, `description`, `form_data`, `status`, `decline_reason`, `submitted_at`, `completed_at`, `admin_notes`, `rejection_reason`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-02-0001', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-02-23\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":true,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":\"payslip for the month of nov-dec 2025\"},\"purpose\":\"supporting documents for my visa application\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Accounting Office\",\"signatureName\":\"Peter Dave Galang Corpuz\",\"contactNo\":\"09171234567\",\"firstName\":\"Peter Dave\",\"middleName\":\"Galang\",\"familyName\":\"Corpuz\",\"dateOfBirth\":\"1990-05-15\",\"placeOfBirth\":\"Manila, Philippines\",\"emailAddress\":\"peter@gmail.com\"}', 'approved', NULL, '2026-02-23 08:07:34', '2026-02-23 08:07:43', NULL, NULL, '2026-02-23 08:07:34', '2026-02-23 08:07:43'),
(2, 1, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-02-0002', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-02-24\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":true,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":null},\"purpose\":\"yeah\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Accounting Office\",\"signatureName\":\"Peter Dave Galang Corpuz\",\"contactNo\":\"09171234567\",\"firstName\":\"Peter Dave\",\"middleName\":\"Galang\",\"familyName\":\"Corpuz\",\"dateOfBirth\":\"1990-05-15\",\"placeOfBirth\":\"Manila, Philippines\",\"emailAddress\":\"peter@gmail.com\"}', 'approved', NULL, '2026-02-24 05:41:56', '2026-02-24 05:42:43', NULL, NULL, '2026-02-24 05:41:56', '2026-02-24 05:42:43'),
(3, 1, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-02-0003', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-02-24\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":true,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":\"yeah\"},\"purpose\":\"yeah\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Accounting Office\",\"contactNo\":\"09171234567\",\"firstName\":\"Peter Dave\",\"middleName\":\"Galang\",\"familyName\":\"Corpuz\",\"dateOfBirth\":\"1990-05-15\",\"placeOfBirth\":\"Manila, Philippines\",\"emailAddress\":\"peter@gmail.com\"}', 'approved', NULL, '2026-02-24 06:25:15', '2026-02-24 06:25:27', NULL, NULL, '2026-02-24 06:25:15', '2026-02-24 06:25:27'),
(4, 1, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-02-0004', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-02-24\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":false,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":\"yes\"},\"purpose\":\"yes\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Budget Office\",\"contactNo\":\"09171234567\",\"firstName\":\"Peter Dave\",\"middleName\":\"Galang\",\"familyName\":\"Corpuz\",\"dateOfBirth\":\"1990-05-15\",\"placeOfBirth\":\"Manila, Philippines\",\"emailAddress\":\"peter@gmail.com\"}', 'approved', NULL, '2026-02-24 06:46:15', '2026-02-24 06:46:35', NULL, NULL, '2026-02-24 06:46:15', '2026-02-24 06:46:35'),
(5, 1, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-02-0005', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-02-24\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":false,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":\"yes\"},\"purpose\":\"yes\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Accounting Office\",\"contactNo\":\"09171234567\",\"firstName\":\"Peter Dave\",\"middleName\":\"Galang\",\"familyName\":\"Corpuz\",\"dateOfBirth\":\"1990-05-15\",\"placeOfBirth\":\"Manila, Philippines\",\"emailAddress\":\"peter@gmail.com\"}', 'approved', NULL, '2026-02-24 06:57:48', '2026-02-24 06:57:59', NULL, NULL, '2026-02-24 06:57:48', '2026-02-24 06:57:59'),
(6, 1, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-02-0006', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-02-25\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":true,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":\"yes\"},\"purpose\":\"yes\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Budget Office\",\"signatureName\":\"Peter Dave Galang Corpuz\",\"contactNo\":\"09171234567\",\"firstName\":\"Peter Dave\",\"middleName\":\"Galang\",\"familyName\":\"Corpuz\",\"dateOfBirth\":\"1990-05-15\",\"placeOfBirth\":\"Manila, Philippines\",\"emailAddress\":\"peter@gmail.com\"}', 'approved', NULL, '2026-02-25 03:25:09', '2026-02-25 03:54:49', NULL, NULL, '2026-02-25 03:25:09', '2026-02-25 03:54:49'),
(7, 1, 1, 'head', 'HR Document Request', 'HR Request', NULL, 'pending', 'Human Resources', NULL, '{\"date\":\"2026-02-25\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":false,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":\"yes\"},\"purpose\":\"yes\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Accounting Office\",\"signatureName\":\"Peter Dave Galang Corpuz\",\"contactNo\":\"09171234567\",\"firstName\":\"Peter Dave\",\"middleName\":\"Galang\",\"familyName\":\"Corpuz\",\"dateOfBirth\":\"1990-05-15\",\"placeOfBirth\":\"Manila, Philippines\",\"emailAddress\":\"peter@gmail.com\"}', 'pending', NULL, '2026-02-25 03:54:29', NULL, NULL, NULL, '2026-02-25 03:54:29', '2026-02-25 03:54:29'),
(8, 4, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-02-0007', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-02-26\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":true,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":\"yes\"},\"purpose\":\"yes\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Accounting Office\",\"signatureName\":\"Juliana Kate  dela Rama\",\"contactNo\":\"09221234567\",\"firstName\":\"Juliana Kate\",\"middleName\":null,\"familyName\":\"dela Rama\",\"dateOfBirth\":\"2003-07-17\",\"placeOfBirth\":\"CDO\",\"emailAddress\":\"juls@gmail.com\"}', 'approved', NULL, '2026-02-26 05:26:20', '2026-02-26 05:30:44', NULL, NULL, '2026-02-26 05:26:20', '2026-02-26 05:30:44'),
(9, 4, 1, 'head', 'HR Document Request', 'HR Request', NULL, 'pending', 'Human Resources', NULL, '{\"date\":\"2026-02-26\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":false,\"certificateOfLeaveWithoutPay\":true,\"certificateOfLeaveCredits\":true,\"clearanceCertificate\":false,\"othersSpecify\":null},\"purpose\":\"jfksalsdj\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Accounting Office\",\"signatureName\":\"Juliana Kate  dela Rama\",\"contactNo\":\"09221234567\",\"firstName\":\"Juliana Kate\",\"middleName\":null,\"familyName\":\"dela Rama\",\"dateOfBirth\":\"2003-07-17\",\"placeOfBirth\":\"CDO\",\"emailAddress\":\"juls@gmail.com\"}', 'rejected', NULL, '2026-02-26 05:30:25', NULL, NULL, 'no no no no no', '2026-02-26 05:30:25', '2026-02-26 05:40:16'),
(10, 4, 1, 'head', 'HR Document Request', 'HR Request', NULL, 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-02\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":true,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":\"payslip for the month nov-dec 2025\"},\"purpose\":\"supporting documents for visa application\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Accounting Office\",\"signatureName\":\"Juliana Kate Villarmino dela Rama\",\"contactNo\":\"09221234567\",\"firstName\":\"Juliana Kate\",\"middleName\":\"Villarmino\",\"familyName\":\"dela Rama\",\"dateOfBirth\":\"2003-07-17\",\"placeOfBirth\":\"CDO\",\"emailAddress\":\"juls@gmail.com\"}', 'pending', NULL, '2026-03-02 03:05:29', NULL, NULL, NULL, '2026-03-02 03:05:29', '2026-03-02 03:05:29'),
(11, 4, 1, 'head', 'HR Document Request', 'HR Request', NULL, 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-02\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":false,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":true,\"othersSpecify\":null},\"purpose\":\"vbnfcvgbhn\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Budget Office\",\"signatureName\":\"Juliana Kate Villarmino dela Rama\",\"contactNo\":\"09221234567\",\"firstName\":\"Juliana Kate\",\"middleName\":\"Villarmino\",\"familyName\":\"dela Rama\",\"dateOfBirth\":\"2003-07-17\",\"placeOfBirth\":\"CDO\",\"emailAddress\":\"juls@gmail.com\"}', 'pending', NULL, '2026-03-02 04:59:45', NULL, NULL, NULL, '2026-03-02 04:59:45', '2026-03-02 04:59:45'),
(12, 4, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-03-0009', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-02\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":false,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":true,\"othersSpecify\":null},\"purpose\":\"vgbhnj\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Welfare Reintegration and Service Division\",\"signatureName\":\"Juliana Kate Villarmino dela Rama\",\"contactNo\":\"09221234567\",\"firstName\":\"Juliana Kate\",\"middleName\":\"Villarmino\",\"familyName\":\"dela Rama\",\"dateOfBirth\":\"2003-07-17\",\"placeOfBirth\":\"CDO\",\"emailAddress\":\"juls@gmail.com\"}', 'approved', NULL, '2026-03-02 05:00:08', '2026-03-04 06:47:34', NULL, NULL, '2026-03-02 05:00:08', '2026-03-04 06:47:34'),
(13, 4, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-03-0008', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-04\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":true,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":\"payslip for the month of nov-dec 2025\"},\"purpose\":\"supporting document for my visa application\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Finance and Administrative Division\",\"signatureName\":\"Juliana Kate Villarmino dela Rama\",\"contactNo\":\"09221234567\",\"firstName\":\"Juliana Kate\",\"middleName\":\"Villarmino\",\"familyName\":\"dela Rama\",\"dateOfBirth\":\"2003-07-17\",\"placeOfBirth\":\"CDO\",\"emailAddress\":\"juls@gmail.com\"}', 'approved', NULL, '2026-03-04 06:43:34', '2026-03-04 06:44:17', NULL, NULL, '2026-03-04 06:43:34', '2026-03-04 06:44:17'),
(14, 4, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-03-0010', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-04\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":true,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":\"payslip for the month of nov-dec 2025\"},\"purpose\":\"supporting document for my visa application\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":\"payslip\"},\"office\":\"Finance and Administrative Division\",\"signatureName\":\"Juliana Kate Villarmino dela Rama\",\"contactNo\":\"09221234567\",\"firstName\":\"Juliana Kate\",\"middleName\":\"Villarmino\",\"familyName\":\"dela Rama\",\"dateOfBirth\":\"2003-07-17\",\"placeOfBirth\":\"CDO\",\"emailAddress\":\"juls@gmail.com\"}', 'approved', NULL, '2026-03-04 07:01:49', '2026-03-04 07:02:08', NULL, NULL, '2026-03-04 07:01:49', '2026-03-04 07:02:08'),
(15, 5, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-03-0011', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-05\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":false,\"certificateOfLeaveWithoutPay\":true,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":null},\"purpose\":\"Testing as a head\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Finance and Administrative Division\",\"signatureName\":\"Pardise  Mimbantas\",\"contactNo\":\"123456789\",\"firstName\":\"Pardise\",\"middleName\":null,\"familyName\":\"Mimbantas\",\"dateOfBirth\":null,\"placeOfBirth\":null,\"emailAddress\":\"pardise@gmail.com\"}', 'approved', NULL, '2026-03-05 11:06:15', '2026-03-05 13:23:03', NULL, NULL, '2026-03-05 11:06:15', '2026-03-05 13:23:03'),
(16, 5, 1, 'head', 'HR Document Request', 'HR Request', NULL, 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-05\",\"documents\":{\"serviceRecord\":true,\"certificateOfEmployment\":true,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":true,\"clearanceCertificate\":false,\"othersSpecify\":null},\"purpose\":\"Testing as a HEad 2\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Budget Office\",\"signatureName\":\"Pardise  Mimbantas\",\"contactNo\":\"123456789\",\"firstName\":\"Pardise\",\"middleName\":null,\"familyName\":\"Mimbantas\",\"dateOfBirth\":null,\"placeOfBirth\":null,\"emailAddress\":\"pardise@gmail.com\"}', 'pending', NULL, '2026-03-05 13:53:04', NULL, NULL, NULL, '2026-03-05 13:53:04', '2026-03-05 13:53:04'),
(17, 5, 1, 'head', 'HR Document Request', 'HR Request', NULL, 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-05\",\"documents\":{\"serviceRecord\":true,\"certificateOfEmployment\":true,\"certificateOfLeaveWithoutPay\":true,\"certificateOfLeaveCredits\":true,\"clearanceCertificate\":true,\"othersSpecify\":null},\"purpose\":\"Testing as a Head 4\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Processing Division\",\"signatureName\":\"Pardise  Mimbantas\",\"contactNo\":\"123456789\",\"firstName\":\"Pardise\",\"middleName\":null,\"familyName\":\"Mimbantas\",\"dateOfBirth\":null,\"placeOfBirth\":null,\"emailAddress\":\"pardise@gmail.com\"}', 'pending', NULL, '2026-03-05 14:06:49', NULL, NULL, NULL, '2026-03-05 14:06:49', '2026-03-05 14:06:49'),
(18, 6, 1, 'head', 'HR Document Request', 'HR Request', NULL, 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-05\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":true,\"certificateOfLeaveWithoutPay\":true,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":null},\"purpose\":\"Testing as a Head 5\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Accounting Office\",\"signatureName\":\"Janice  Beating\",\"contactNo\":\"123123123\",\"firstName\":\"Janice\",\"middleName\":null,\"familyName\":\"Beating\",\"dateOfBirth\":null,\"placeOfBirth\":null,\"emailAddress\":\"accounting@gmail.com\"}', 'pending', NULL, '2026-03-05 14:36:11', NULL, NULL, NULL, '2026-03-05 14:36:11', '2026-03-05 14:36:11'),
(19, 5, 1, 'head', 'HR Document Request', 'HR Request', NULL, 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-06\",\"documents\":{\"serviceRecord\":true,\"certificateOfEmployment\":true,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":null},\"purpose\":\"Testing as PR Head 1\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Accounting Office\",\"signatureName\":\"Pardise  Mimbantas\",\"contactNo\":\"123456789\",\"firstName\":\"Pardise\",\"middleName\":null,\"familyName\":\"Mimbantas\",\"dateOfBirth\":null,\"placeOfBirth\":null,\"emailAddress\":\"pardise@gmail.com\"}', 'pending', NULL, '2026-03-06 05:06:34', NULL, NULL, NULL, '2026-03-06 05:06:34', '2026-03-06 05:06:34'),
(20, 8, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-03-0012', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-06\",\"documents\":{\"serviceRecord\":true,\"certificateOfEmployment\":true,\"certificateOfLeaveWithoutPay\":true,\"certificateOfLeaveCredits\":true,\"clearanceCertificate\":true,\"othersSpecify\":\"Testing as HR Head 123\"},\"purpose\":\"Testing as HR Head 123\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Accounting Office\",\"signatureName\":\"Alanisah  Macagaan\",\"contactNo\":\"0\",\"firstName\":\"Alanisah\",\"middleName\":null,\"familyName\":\"Macagaan\",\"dateOfBirth\":null,\"placeOfBirth\":null,\"emailAddress\":\"alanisah@gmail.com\"}', 'approved', NULL, '2026-03-06 08:02:54', '2026-03-06 08:03:39', NULL, NULL, '2026-03-06 08:02:54', '2026-03-06 08:03:39'),
(21, 8, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-03-0013', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-06\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":false,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":true,\"clearanceCertificate\":false,\"othersSpecify\":\"Testing as HR Head 1234\"},\"purpose\":\"Testing as HR Head 1234\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":\"Testing as HR Head 1234\"},\"office\":\"Budget Office\",\"signatureName\":\"Alanisah  Macagaan\",\"contactNo\":\"0\",\"firstName\":\"Alanisah\",\"middleName\":null,\"familyName\":\"Macagaan\",\"dateOfBirth\":null,\"placeOfBirth\":null,\"emailAddress\":\"alanisah@gmail.com\"}', 'approved', NULL, '2026-03-06 08:07:04', '2026-03-06 08:07:17', NULL, NULL, '2026-03-06 08:07:04', '2026-03-06 08:07:17'),
(22, 8, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-03-0014', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-06\",\"documents\":{\"serviceRecord\":true,\"certificateOfEmployment\":false,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":\"Testing as HR Head 123456\"},\"purpose\":\"Testing as HR Head 12356\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":\"Testing as HR Head 123456\"},\"office\":\"Finance and Administrative Division\",\"signatureName\":\"Alanisah  Macagaan\",\"contactNo\":\"0\",\"firstName\":\"Alanisah\",\"middleName\":null,\"familyName\":\"Macagaan\",\"dateOfBirth\":null,\"placeOfBirth\":null,\"emailAddress\":\"alanisah@gmail.com\"}', 'approved', NULL, '2026-03-06 08:08:43', '2026-03-06 08:09:03', NULL, NULL, '2026-03-06 08:08:43', '2026-03-06 08:09:03'),
(23, 8, 1, 'head', 'HR Document Request', 'HR Request', NULL, 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-06\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":false,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":\"Testing as HR Head 1234567\"},\"purpose\":\"Testing as HR Head 1234567\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":\"Testing as HR Head 1234567\"},\"office\":\"Procurement Office\",\"signatureName\":\"Alanisah  Macagaan\",\"contactNo\":\"0\",\"firstName\":\"Alanisah\",\"middleName\":null,\"familyName\":\"Macagaan\",\"dateOfBirth\":null,\"placeOfBirth\":null,\"emailAddress\":\"alanisah@gmail.com\"}', 'rejected', NULL, '2026-03-06 08:09:20', NULL, NULL, 'Testing as HR Head 1234567', '2026-03-06 08:09:20', '2026-03-06 08:09:30'),
(24, 5, 1, 'head', 'HR Document Request', 'HR Request', 'DMW-HRMO-PERSONNEL-A-RQST-26-03-0015', 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-12\",\"documents\":{\"serviceRecord\":true,\"certificateOfEmployment\":true,\"certificateOfLeaveWithoutPay\":true,\"certificateOfLeaveCredits\":true,\"clearanceCertificate\":true,\"othersSpecify\":\"Testing 123\"},\"purpose\":\"Testing 123\",\"additionalInfo\":{\"salaryCost\":true,\"serviceGaps\":true,\"othersSpecify\":\"Testing 123\"},\"office\":\"Records Management Office\",\"signatureName\":\"Pardise  Mimbantas\",\"contactNo\":\"123456789\",\"firstName\":\"Pardise\",\"middleName\":null,\"familyName\":\"Mimbantas\",\"dateOfBirth\":null,\"placeOfBirth\":null,\"emailAddress\":\"pardise@gmail.com\"}', 'approved', NULL, '2026-03-12 07:45:08', '2026-03-12 07:45:34', NULL, NULL, '2026-03-12 07:45:08', '2026-03-12 07:45:34'),
(25, 5, 1, 'head', 'HR Document Request', 'HR Request', NULL, 'pending', 'Human Resources', NULL, '{\"date\":\"2026-03-12\",\"documents\":{\"serviceRecord\":false,\"certificateOfEmployment\":false,\"certificateOfLeaveWithoutPay\":false,\"certificateOfLeaveCredits\":false,\"clearanceCertificate\":false,\"othersSpecify\":\"Testing 123\"},\"purpose\":\"Testing 123\",\"additionalInfo\":{\"salaryCost\":false,\"serviceGaps\":false,\"othersSpecify\":null},\"office\":\"Finance and Administrative Division\",\"signatureName\":\"Pardise  Mimbantas\",\"contactNo\":\"123456789\",\"firstName\":\"Pardise\",\"middleName\":null,\"familyName\":\"Mimbantas\",\"dateOfBirth\":null,\"placeOfBirth\":null,\"emailAddress\":\"pardise@gmail.com\"}', 'rejected', NULL, '2026-03-12 07:46:09', NULL, NULL, 'Testing 123', '2026-03-12 07:46:09', '2026-03-12 07:46:20');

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
(1, 1, 4, 'RFQ-2026-03-001', '{\"businessName\":\"Gaisano Mall\",\"date\":\"2026-03-03\",\"address\":\"CDO\",\"items\":[{\"seqNo\":\"1\",\"stockNo\":\"PR-2026-0001\",\"qty\":\"20\",\"unit\":\"ream\",\"description\":\"bondpaper\",\"unitCost\":\"200\",\"totalCost\":\"4000.00\",\"prItemIndex\":0}],\"canvassedBy\":{\"loggedInUser\":\"Juliana Kate dela Rama\",\"additionalNames\":[\"Yana dela Rama\"],\"additionalName\":\"Yana dela Rama\"},\"communicatedBy\":[{\"name\":\"Juliana Kate dela Rama\",\"position\":\"Assistant Aide\",\"date\":\"2026-03-03\",\"tinNo\":null,\"phone\":\"09264951579\",\"email\":\"juls@gmail.com\"}],\"approver\":{\"name\":null,\"title\":null},\"requirements\":{\"vat\":false,\"businessPermit\":false,\"taxClearance\":false,\"philReg\":false},\"paymentTerms\":\"Send bill\\/30 days from delivery\"}', 'approved', NULL, '2026-03-03 03:24:05', '2026-03-03 05:26:28'),
(2, 12, 4, 'RFQ-2026-03-002', '{\"businessName\":\"Naational Book Store\",\"date\":\"2026-03-06\",\"address\":\"Cogon\",\"items\":[{\"seqNo\":\"1\",\"stockNo\":\"PR-2026-0001\",\"qty\":\"1233\",\"unit\":\"sets\",\"description\":\"Testing as employee 1\",\"unitCost\":\"33\",\"totalCost\":\"40689.00\",\"prItemIndex\":0}],\"canvassedBy\":{\"loggedInUser\":\"Juliana Kate dela Rama\",\"additionalNames\":[],\"additionalName\":null},\"communicatedBy\":[{\"name\":\"Peter Dave\",\"position\":\"Assisstant Aide III\",\"date\":\"2026-03-06\",\"tinNo\":null,\"phone\":null,\"email\":null}],\"approver\":{\"name\":null,\"title\":null},\"requirements\":{\"vat\":true,\"businessPermit\":true,\"taxClearance\":true,\"philReg\":true},\"paymentTerms\":\"cash\"}', 'approved', NULL, '2026-03-06 05:40:54', '2026-03-06 05:41:08'),
(3, 14, 7, 'RFQ-2026-03-003', '{\"businessName\":\"Testing as HR Head 4\",\"date\":\"2026-03-06\",\"address\":\"Testing as HR Head 4\",\"items\":[{\"seqNo\":\"1\",\"stockNo\":\"PR-2026-0001\",\"qty\":\"1\",\"unit\":\"box\",\"description\":\"Testing as HR Head 5\",\"unitCost\":\"1000\",\"totalCost\":\"1000.00\",\"prItemIndex\":0}],\"canvassedBy\":{\"loggedInUser\":\"Jermelyn Dacula\",\"additionalNames\":[],\"additionalName\":null},\"communicatedBy\":[{\"name\":\"Testing as HR Head 4\",\"position\":\"Testing as HR Head 4\",\"date\":\"2026-03-06\",\"tinNo\":null,\"phone\":null,\"email\":null}],\"approver\":{\"name\":null,\"title\":null},\"requirements\":{\"vat\":true,\"businessPermit\":false,\"taxClearance\":true,\"philReg\":true},\"paymentTerms\":\"Testing as HR Head 4\"}', 'rejected', 'Testing Rejection 1', '2026-03-06 06:11:20', '2026-03-06 07:15:02'),
(4, 16, 8, 'RFQ-2026-03-004', '{\"businessName\":\"Testing as budget Head 1234\",\"date\":\"2026-03-06\",\"address\":\"Testing as budget Head 1234\",\"items\":[{\"seqNo\":\"1\",\"stockNo\":\"PR-2026-0001\",\"qty\":\"1\",\"unit\":\"pieces\",\"description\":\"Testing as budget Head 1234\",\"unitCost\":\"231\",\"totalCost\":\"231.00\",\"prItemIndex\":0}],\"canvassedBy\":{\"loggedInUser\":\"Alanisah Macagaan\",\"additionalNames\":[],\"additionalName\":null},\"communicatedBy\":[{\"name\":\"Testing as budget Head 1234\",\"position\":\"Testing as budget Head 1234\",\"date\":\"2026-03-06\",\"tinNo\":null,\"phone\":null,\"email\":null},{\"name\":\"Testing as budget Head 1234\",\"position\":\"Testing as budget Head 1234\",\"date\":\"2026-03-06\",\"tinNo\":null,\"phone\":null,\"email\":null}],\"approver\":{\"name\":null,\"title\":null},\"requirements\":{\"vat\":false,\"businessPermit\":true,\"taxClearance\":true,\"philReg\":false},\"paymentTerms\":\"Testing as budget Head 1234\"}', 'approved', NULL, '2026-03-06 08:19:52', '2026-03-06 08:29:19'),
(5, 17, 8, 'RFQ-2026-03-005', '{\"businessName\":\"Testing as budget Head 12345\",\"date\":\"2026-03-06\",\"address\":\"Testing as budget Head 12345\",\"items\":[{\"seqNo\":\"1\",\"stockNo\":\"PR-2026-0001\",\"qty\":\"12\",\"unit\":\"box\",\"description\":\"Testing as budget Head 12345\",\"unitCost\":\"23\",\"totalCost\":\"276.00\",\"prItemIndex\":0}],\"canvassedBy\":{\"loggedInUser\":\"Alanisah Macagaan\",\"additionalNames\":[],\"additionalName\":null},\"communicatedBy\":[{\"name\":\"Testing as budget Head 12345\",\"position\":\"Testing as budget Head 12345\",\"date\":\"2026-03-06\",\"tinNo\":null,\"phone\":null,\"email\":null}],\"approver\":{\"name\":null,\"title\":null},\"requirements\":{\"vat\":true,\"businessPermit\":false,\"taxClearance\":false,\"philReg\":false},\"paymentTerms\":\"Testing as budget Head 12345\"}', 'approved', NULL, '2026-03-06 08:34:09', '2026-03-06 08:35:03'),
(6, 21, 7, 'RFQ-2026-03-006', '{\"businessName\":\"Mastertech\",\"date\":\"2026-03-12\",\"address\":\"Capisnon village\",\"items\":[{\"seqNo\":\"1\",\"stockNo\":\"PR-2026-0001\",\"qty\":\"1\",\"unit\":\"pc\",\"description\":\"USB mouse\",\"unitCost\":\"1000\",\"totalCost\":\"1000.00\",\"prItemIndex\":0}],\"canvassedBy\":{\"loggedInUser\":\"Jermelyn Dacula\",\"additionalNames\":[],\"additionalName\":null},\"communicatedBy\":[{\"name\":\"Peter Dave Corpuz\",\"position\":\"missionary\",\"date\":\"2026-03-12\",\"tinNo\":null,\"phone\":null,\"email\":null}],\"approver\":{\"name\":null,\"title\":null},\"requirements\":{\"vat\":true,\"businessPermit\":false,\"taxClearance\":false,\"philReg\":true},\"paymentTerms\":\"cash\"}', 'approved', NULL, '2026-03-12 06:41:08', '2026-03-12 06:42:09'),
(7, 23, 7, 'RFQ-2026-03-007', '{\"businessName\":\"Testing 1234\",\"date\":\"2026-03-12\",\"address\":\"Testing 1234\",\"items\":[{\"seqNo\":\"1\",\"stockNo\":\"PR-2026-0001\",\"qty\":\"12\",\"unit\":\"ream\",\"description\":\"Testing 1234\",\"unitCost\":\"232\",\"totalCost\":\"2784.00\",\"prItemIndex\":0}],\"canvassedBy\":{\"loggedInUser\":\"Jermelyn Dacula\",\"additionalNames\":[],\"additionalName\":null},\"communicatedBy\":[{\"name\":\"Testing 1234\",\"position\":\"Testing 1234\",\"date\":\"2026-03-12\",\"tinNo\":null,\"phone\":null,\"email\":null}],\"approver\":{\"name\":null,\"title\":null},\"requirements\":{\"vat\":true,\"businessPermit\":false,\"taxClearance\":true,\"philReg\":false},\"paymentTerms\":\"Testing 1234\"}', 'rejected', 'Testing 1234', '2026-03-12 07:43:10', '2026-03-12 07:44:00'),
(8, 24, 8, 'RFQ-2026-03-008', '{\"businessName\":\"Testing 123\",\"date\":\"2026-03-12\",\"address\":\"Testing 123\",\"items\":[{\"seqNo\":\"1\",\"stockNo\":\"PR-2026-0001\",\"qty\":\"12\",\"unit\":\"ream\",\"description\":\"Testing 123\",\"unitCost\":\"65\",\"totalCost\":\"780.00\",\"prItemIndex\":0}],\"canvassedBy\":{\"loggedInUser\":\"Alanisah Macagaan\",\"additionalNames\":[],\"additionalName\":null},\"communicatedBy\":[{\"name\":\"Testing 123\",\"position\":\"Testing 123\",\"date\":\"2026-03-12\",\"tinNo\":\"Testing 123\",\"phone\":\"Testing 123\",\"email\":\"Testing 123\"}],\"approver\":{\"name\":null,\"title\":null},\"requirements\":{\"vat\":true,\"businessPermit\":true,\"taxClearance\":false,\"philReg\":false},\"paymentTerms\":\"Testing 123\"}', 'pending', NULL, '2026-03-12 07:51:35', '2026-03-12 07:51:35');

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
('HchsODp0WmjLsV3Zrf26Y2bCHxSRBD83Uysk0H8H', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:149.0) Gecko/20100101 Firefox/149.0', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiUzhvNmFXVlVkajN5WW9sQldlajBETnBtY25HN2lna0dBSDRKRXlKOCI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9fQ==', 1776135328),
('HDVrr7Cd2tu4Gxc6I6KYjhDPYOaTKOFzMgO2j6Ip', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:149.0) Gecko/20100101 Firefox/149.0', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoid2dmNWNIQUV5eTdUbjc0SFFrUmp2S0VhWWJLT3NiVVVWSzhEbEhBYyI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MzM6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9hcGkvb2ZmaWNlcyI7czo1OiJyb3V0ZSI7czoxNDoib2ZmaWNlcy5nZXRBbGwiO31zOjY6Il9mbGFzaCI7YToyOntzOjM6Im9sZCI7YTowOnt9czozOiJuZXciO2E6MDp7fX1zOjc6InVzZXJfaWQiO2k6MTtzOjQ6InJvbGUiO3M6NToiYWRtaW4iO30=', 1776135361),
('J2O8fYlTGfwTHJxVxZMERpx91qjzByn3X9Sra2Qq', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:149.0) Gecko/20100101 Firefox/149.0', 'YTo1OntzOjY6Il90b2tlbiI7czo0MDoiRzlkbllnOGEyRzZvZkFPc2w5WUdDbTE3Y09UbEVrUTFYSU4xY0dMQyI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6NDA6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9lbXBsb3llZV9kYXNoYm9hcmQiO3M6NToicm91dGUiO3M6MTg6ImVtcGxveWVlLmRhc2hib2FyZCI7fXM6NzoidXNlcl9pZCI7aToxO3M6NDoicm9sZSI7czo4OiJlbXBsb3llZSI7fQ==', 1776135392),
('nl6GsNBuUMOeZ8PJVnFKzgpgKaPOT2UDFoEYh7tw', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:149.0) Gecko/20100101 Firefox/149.0', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiOXlPanJ0UkhoWlByc0xvMEltVEE1d3dIMktOeGdvN3VsdVlSd0dubSI7czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9fQ==', 1776133416),
('qskVwh0H28LXcmB1giAWyyNuDHE4SH4sTOfNolqn', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:149.0) Gecko/20100101 Firefox/149.0', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiOEY4cVJROVJITnRMVlFlQ0FXT3VFc3RTNUQxOE1YcDZKR3VNU2hUOCI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6MjE6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMCI7czo1OiJyb3V0ZSI7Tjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1776133381),
('xZ9WfHhr1v0b6vdlj98ukiht3zG7cfnWi0yoUbc0', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:149.0) Gecko/20100101 Firefox/149.0', 'YTozOntzOjY6Il90b2tlbiI7czo0MDoiY0VuZVY0eEFLNnptbHpJS091TmVmZ3ZIUDdtckQ3U2JBOUppekRZYiI7czo5OiJfcHJldmlvdXMiO2E6Mjp7czozOiJ1cmwiO3M6Mzg6Imh0dHA6Ly8xMjcuMC4wLjE6ODAwMC9hcGkvZGVzaWduYXRpb25zIjtzOjU6InJvdXRlIjtzOjE5OiJkZXNpZ25hdGlvbnMuZ2V0QWxsIjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==', 1776132397);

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
-- Indexes for table `conpca_documents`
--
ALTER TABLE `conpca_documents`
  ADD PRIMARY KEY (`id`),
  ADD KEY `conpca_documents_user_id_index` (`user_id`);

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
  ADD KEY `rfq_employee_id_foreign` (`employee_id`),
  ADD KEY `rfq_procurement_request_id_foreign` (`procurement_request_id`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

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
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT for table `admins`
--
ALTER TABLE `admins`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `audit_logs`
--
ALTER TABLE `audit_logs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1010;

--
-- AUTO_INCREMENT for table `budget_requests`
--
ALTER TABLE `budget_requests`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `conpca_documents`
--
ALTER TABLE `conpca_documents`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `designations`
--
ALTER TABLE `designations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `divisions`
--
ALTER TABLE `divisions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `employees`
--
ALTER TABLE `employees`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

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
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=83;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=898;

--
-- AUTO_INCREMENT for table `offices`
--
ALTER TABLE `offices`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `procurement_requests`
--
ALTER TABLE `procurement_requests`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT for table `requests`
--
ALTER TABLE `requests`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=36;

--
-- AUTO_INCREMENT for table `rfq`
--
ALTER TABLE `rfq`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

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
  ADD CONSTRAINT `rfq_procurement_request_id_foreign` FOREIGN KEY (`procurement_request_id`) REFERENCES `procurement_requests` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
