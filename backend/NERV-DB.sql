/*
SQLyog Community v13.2.0 (64 bit)
MySQL - 9.0.1 : Database - nerv-ai
*********************************************************************
*/

/*!40101 SET NAMES utf8 */;

/*!40101 SET SQL_MODE=''*/;

/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
CREATE DATABASE /*!32312 IF NOT EXISTS*/`nerv-ai` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `nerv-ai`;

/*Table structure for table `crops` */

DROP TABLE IF EXISTS `crops`;

CREATE TABLE `crops` (
  `crop_id` varchar(100) NOT NULL,
  `crop_name` varchar(100) DEFAULT NULL,
  `hindi_name` varchar(100) DEFAULT NULL,
  `category` varchar(100) DEFAULT NULL,
  `season` varchar(100) DEFAULT NULL,
  `water_requirement` varchar(100) DEFAULT NULL,
  `description` text,
  PRIMARY KEY (`crop_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Data for the table `crops` */

/*Table structure for table `farm` */

DROP TABLE IF EXISTS `farm`;

CREATE TABLE `farm` (
  `farm_id` varchar(100) NOT NULL,
  `farmer_id` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `district` varchar(100) DEFAULT NULL,
  `soil_type_id` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`farm_id`),
  KEY `farmer_id` (`farmer_id`),
  CONSTRAINT `farm_ibfk_1` FOREIGN KEY (`farmer_id`) REFERENCES `farmer` (`farmer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Data for the table `farm` */

/*Table structure for table `farmer` */

DROP TABLE IF EXISTS `farmer`;

CREATE TABLE `farmer` (
  `farmer_id` varchar(100) NOT NULL,
  `full_name` varchar(100) DEFAULT NULL,
  `password` varchar(100) DEFAULT NULL,
  `phone_number` varchar(10) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`farmer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Data for the table `farmer` */

/*Table structure for table `mandi_prices` */

DROP TABLE IF EXISTS `mandi_prices`;

CREATE TABLE `mandi_prices` (
  `price_id` varchar(100) NOT NULL,
  `mandi_id` varchar(100) DEFAULT NULL,
  `crop_id` varchar(100) DEFAULT NULL,
  `variety` varchar(100) DEFAULT NULL,
  `grade` varchar(100) DEFAULT NULL,
  `min_price` decimal(40,0) DEFAULT NULL,
  `max_price` decimal(40,0) DEFAULT NULL,
  PRIMARY KEY (`price_id`),
  KEY `crop_id` (`crop_id`),
  KEY `mandi_prices_ibfk_1` (`mandi_id`),
  CONSTRAINT `mandi_prices_ibfk_1` FOREIGN KEY (`mandi_id`) REFERENCES `mandis` (`mandi_id`),
  CONSTRAINT `mandi_prices_ibfk_2` FOREIGN KEY (`crop_id`) REFERENCES `crops` (`crop_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Data for the table `mandi_prices` */

/*Table structure for table `mandis` */

DROP TABLE IF EXISTS `mandis`;

CREATE TABLE `mandis` (
  `mandi_id` varchar(100) NOT NULL,
  `mandi_name` varchar(100) DEFAULT NULL,
  `state` varchar(100) DEFAULT NULL,
  `district` varchar(100) DEFAULT NULL,
  `address` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`mandi_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Data for the table `mandis` */

/*Table structure for table `recommendations` */

DROP TABLE IF EXISTS `recommendations`;

CREATE TABLE `recommendations` (
  `recommendation_id` varchar(100) NOT NULL,
  `request_id` int NOT NULL AUTO_INCREMENT,
  `farm_id` varchar(100) DEFAULT NULL,
  `crop_id` varchar(100) DEFAULT NULL,
  `suitability_score` varchar(100) DEFAULT NULL,
  `estimated_investment` varchar(100) DEFAULT NULL,
  `estimated_selling_price` varchar(100) DEFAULT NULL,
  `estimated_revenue` varchar(100) DEFAULT NULL,
  `estimated_profit` varchar(100) DEFAULT NULL,
  `risk_level` varchar(100) DEFAULT NULL,
  `recommendation_reason` text,
  PRIMARY KEY (`recommendation_id`),
  KEY `request_id` (`request_id`),
  KEY `farm_id` (`farm_id`),
  KEY `crop_id` (`crop_id`),
  CONSTRAINT `recommendations_ibfk_1` FOREIGN KEY (`farm_id`) REFERENCES `farm` (`farm_id`),
  CONSTRAINT `recommendations_ibfk_2` FOREIGN KEY (`crop_id`) REFERENCES `crops` (`crop_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Data for the table `recommendations` */

/*Table structure for table `soil` */

DROP TABLE IF EXISTS `soil`;

CREATE TABLE `soil` (
  `soil_type_id` varchar(100) NOT NULL,
  `soil_name` varchar(100) DEFAULT NULL,
  `hindi_name` varchar(100) DEFAULT NULL,
  `water_retention` varchar(100) DEFAULT NULL,
  `drainage` varchar(100) DEFAULT NULL,
  `advantages` text,
  `disadvantages` text,
  PRIMARY KEY (`soil_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

/*Data for the table `soil` */

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;
