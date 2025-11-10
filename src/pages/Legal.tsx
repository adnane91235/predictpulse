import React from "react";
import {useParams} from "react-router-dom";
export default function Legal(){
  const {doc}=useParams();
  return <div className="container section"><h2>{doc?.toUpperCase()}</h2><p>Legal content placeholder.</p></div>
}
