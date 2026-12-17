import React from "react";
import {
  FaBarcode,
  FaCamera,
  FaChartLine,
  FaCloud,
  FaCubes,
  FaDatabase,
  FaMobileAlt,
  FaRobot,
  FaServer,
} from "react-icons/fa";
import {
  SiAmazonwebservices,
  SiAndroid,
  SiAwslambda,
  SiExpress,
  SiFirebase,
  SiFramer,
  SiGoogle,
  SiHtml5,
  SiJavascript,
  SiJetpackcompose,
  SiKotlin,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiOpenjdk,
  SiOracle,
  SiPython,
  SiReact,
  SiSpringboot,
  SiSwift,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";

export const SkillIcon: React.FC<{ name: string; className?: string }> = ({
  name,
  className = "h-3.5 w-3.5 shrink-0",
}) => {
  const key = name.toLowerCase();

  if (key.includes("kotlin")) return <SiKotlin className={className} />;
  if (key.includes("typescript")) return <SiTypescript className={className} />;
  if (key.includes("javascript")) return <SiJavascript className={className} />;
  if (key === "java") return <SiOpenjdk className={className} />;
  if (key.includes("python")) return <SiPython className={className} />;
  if (key.includes("swift")) return <SiSwift className={className} />;
  if (key === "sql") return <FaDatabase className={className} />;
  if (key.includes("jetpack compose")) return <SiJetpackcompose className={className} />;
  if (key.includes("glance")) return <SiAndroid className={className} />;
  if (key.includes("camerax") || key.includes("ml kit")) return <FaCamera className={className} />;
  if (key.includes("zebra") || key.includes("datawedge")) return <FaBarcode className={className} />;
  if (key.includes("react native")) return <FaMobileAlt className={className} />;
  if (key.includes("react")) return <SiReact className={className} />;
  if (key.includes("next.js")) return <SiNextdotjs className={className} />;
  if (key.includes("tailwind")) return <SiTailwindcss className={className} />;
  if (key.includes("framer")) return <SiFramer className={className} />;
  if (key.includes("html")) return <SiHtml5 className={className} />;
  if (key.includes("node")) return <SiNodedotjs className={className} />;
  if (key.includes("express")) return <SiExpress className={className} />;
  if (key.includes("spring")) return <SiSpringboot className={className} />;
  if (key.includes("mysql")) return <SiMysql className={className} />;
  if (key.includes("oracle")) return <SiOracle className={className} />;
  if (key.includes("firebase")) return <SiFirebase className={className} />;
  if (key.includes("rest") || key.includes("knex")) return <FaServer className={className} />;
  if (key.includes("lambda")) return <SiAwslambda className={className} />;
  if (key.includes("bedrock") || key.includes("cloudformation") || key.includes("s3"))
    return <SiAmazonwebservices className={className} />;
  if (key.includes("x-ray") || key.includes("cloudwatch")) return <FaChartLine className={className} />;
  if (key.includes("multi-agent")) return <FaRobot className={className} />;
  if (key.includes("google")) return <SiGoogle className={className} />;
  if (key.includes("cloud")) return <FaCloud className={className} />;

  return <FaCubes className={className} />;
};
